import { copyFileSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";

const root = join(import.meta.dirname, "..");
const library = createRequire(join(root, "packages/reca/package.json"));
const { version } = library("./package.json");
const compiler = library.resolve("typescript/package.json");
const tsc = join(dirname(compiler), library(compiler).bin.tsc);
const npm = process.env.npm_execpath;
const cwd = mkdtempSync(join(tmpdir(), "reca-consumer-"));

try {
    const args = [npm, "pack", "-w", "packages/reca", "--ignore-scripts", "--json", "--pack-destination", cwd];
    const [packed] = JSON.parse(execFileSync(process.execPath, args, { cwd: root, encoding: "utf8" }));
    assert.equal(packed.name, "reca");
    assert.equal(packed.version, version);
    const archive = join(cwd, packed.filename);

    writeFileSync(join(cwd, "package.json"), JSON.stringify({ private: true, type: "module" }));
    const install = [npm, "install", "--ignore-scripts", "--no-audit", "--no-fund", "--prefer-offline", archive];
    execFileSync(process.execPath, install, { cwd, stdio: "inherit" });
    const installed = JSON.parse(readFileSync(join(cwd, "node_modules/reca/package.json"), "utf8"));
    assert.equal(installed.version, version);

    copyFileSync(join(import.meta.dirname, "package-consumer.mts"), join(cwd, "consumer.mts"));
    const compile = [tsc, "--strict", "--module", "NodeNext", "--target", "ES2020", "--skipLibCheck", "false", "consumer.mts"];
    for (const flags of [[], ["--experimentalDecorators", "false"], ["--experimentalDecorators", "true"]]) {
        execFileSync(process.execPath, [...compile, ...flags], { cwd, stdio: "inherit" });
        execFileSync(process.execPath, ["consumer.mjs"], { cwd, stdio: "inherit" });
        process.stdout.write(`Decorators without reflect-metadata: ${flags.join(" ") || "default"} passed\n`);
    }
    if (process.argv[2]) {
        copyFileSync(archive, process.argv[2]);
    }
    process.stdout.write(`${packed.filename}: public ESM imports and TypeScript declarations passed\n`);
} finally {
    rmSync(cwd, { recursive: true, force: true });
}
