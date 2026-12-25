import { act, cleanup, render } from "@testing-library/react";
import { createElement, createRef, useImperativeHandle } from "react";
import { mkdtempSync, rmSync } from "node:fs";
import { TestDIService } from "../tests/fixtures/services/TestDIService.js";
import assert from "node:assert/strict";
import { counterClass } from "./counter.js";
import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";
import { table } from "node:console";

const count = 1000;
const samples = 7;
const baseline = process.argv[2] ?? "v2.13.5";
const mountBudgets = { "Store mount (ms)": 80, "AutoStore mount (ms)": 160 };

// Load both source trees with the same compiler, React and first-di versions.
const loadVersion = async (directory) => {
    const root = pathToFileURL(`${directory}/src/`);
    const api = await import(new URL("index.ts", root));
    const { useServerStore: inject } = await import(new URL("hooks/UseServerStore.ts", root));
    return { ...api, inject };
};

const loadBaseline = async () => {
    const args = ["rev-parse", "--verify", "--end-of-options", `${baseline}^{commit}`];
    const revision = execFileSync("git", args, { encoding: "utf8" }).trim();
    const archive = execFileSync("git", ["archive", "--format=tar", revision, "src"]);
    const directory = mkdtempSync(".reca-bench-");
    try {
        execFileSync("tar", ["-xf", "-", "-C", directory], { input: archive });
        return await loadVersion(directory);
    } finally {
        rmSync(directory, { recursive: true, force: true });
    }
};

const measureCreation = async (create) => {
    globalThis.gc();
    const before = process.memoryUsage().heapUsed;
    const start = performance.now();
    const stores = Array.from({ length: count }, create);
    // Include AutoStore's deferred property descriptors in time and retained heap.
    await Promise.resolve();
    const elapsed = performance.now() - start;
    globalThis.gc();
    const bytes = process.memoryUsage().heapUsed - before;
    assert.equal(stores.length, count);
    return { elapsed, bytes: bytes / count };
};

const measureUpdate = async (instances, container) => {
    const start = performance.now();
    act(() => {
        instances.forEach(({ storeRef }) => storeRef.current.increment());
    });
    await Promise.resolve();
    const elapsed = performance.now() - start;
    assert.equal(container.textContent, "1".repeat(count));
    return elapsed;
};

const measureReact = async (useStore, Counter) => {
    const View = ({ storeRef }) => {
        const store = useStore(Counter);
        useImperativeHandle(storeRef, () => store, [store]);
        return store.value;
    };
    const instances = Array.from({ length: count }, (value, key) => ({ key, storeRef: createRef() }));
    const components = instances.map((props) => createElement(View, props));
    const start = performance.now();
    const view = render(components);
    await Promise.resolve();
    const mount = performance.now() - start;
    const update = await measureUpdate(instances, view.container);
    cleanup();
    return { mount, update };
};

const measureCounter = async (useStore, Counter, name) => {
    const { elapsed, bytes } = await measureCreation(() => new Counter());
    const { mount, update } = await measureReact(useStore, Counter);
    return {
        [`${name} create (ms)`]: elapsed,
        [`${name} heap (B/instance)`]: bytes,
        [`${name} mount (ms)`]: mount,
        [`${name} update (ms)`]: update
    };
};

const workload = ({ Store, AutoStore, inject, useStore }) => {
    const ManualCounter = counterClass(Store, true);
    const AutoCounter = counterClass(AutoStore, false);
    class InjectedStore extends Store {

        constructor (service) {
            super();
            this.service = service;
        }

    }
    Reflect.defineMetadata("design:paramtypes", [TestDIService], InjectedStore);
    assert.ok(inject(InjectedStore).service instanceof TestDIService);

    return async () => ({
        ...await measureCounter(useStore, ManualCounter, "Store"),
        ...await measureCounter(useStore, AutoCounter, "AutoStore"),
        "Store + DI create (ms)": (await measureCreation(() => inject(InjectedStore))).elapsed
    });
};

const versions = [workload(await loadBaseline()), workload(await loadVersion("."))];
const results = [[], []];
// Discard the warm-up and alternate order to reduce first-run bias.
const runRound = async (round) => {
    const first = round % 2;
    const second = 1 - first;
    const firstRun = await versions[first]();
    const secondRun = await versions[second]();
    if (round > 0) {
        results[first].push(firstRun);
        results[second].push(secondRun);
    }
    if (round < samples) {
        await runRound(round + 1);
    }
};
await runRound(0);

const comparison = {};
for (const metric of Object.keys(results[0][0])) {
    const [previous, current] = results.map((runs) => runs.map((run) => run[metric])
        .sort((left, right) => left - right)[Math.floor(samples / 2)]);
    comparison[metric] = {
        baseline: previous.toFixed(3),
        current: current.toFixed(3),
        change: previous > 0 ? `${((current / previous - 1) * 100).toFixed(1)}%` : "n/a",
        budget: mountBudgets[metric] ? `< ${mountBudgets[metric]} ms` : ""
    };
}
process.stdout.write(`Node ${process.version} | ${baseline} vs working tree | ${count} instances | median of ${samples} runs\n`);
table(comparison);
