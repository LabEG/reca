import { AutoStore, Config, DiConfig, Store, config, notAuto, notRedraw, reflection, useStore, useStoreAsync } from "reca";

if ("getMetadata" in Reflect || "defineMetadata" in Reflect) {
    throw new Error("Importing ReCA must not load reflect-metadata");
}

const ignored = Symbol("ignored");

class BaseCounter extends AutoStore {
    @notAuto()
    public [ignored] = 0;
}

class Counter extends BaseCounter {
    public count = 0;

    @notAuto()
    public cache = 0;

    @notAuto()
    public manual(): this {
        return this;
    }

    @notRedraw()
    public silent(): this {
        return this;
    }

    public regular(): this {
        return this;
    }
}

const counter = useStore(Counter);
const pending: Promise<Counter> = useStoreAsync(Counter);
const count: number = counter.count;
// @ts-expect-error The public hook must infer Counter rather than any.
void (counter.count satisfies string);

if (!(counter instanceof Store) || !((await pending) instanceof Counter) || count !== 0) {
    throw new Error("Unexpected public store or hook result");
}
if (!(config instanceof Config) || !(config.di instanceof DiConfig)) {
    throw new Error("Invalid configuration exports");
}
if (typeof reflection !== "function" || typeof notAuto() !== "function" || typeof notRedraw() !== "function") {
    throw new Error("Invalid decorator exports");
}

const other = await pending;
for (const store of [counter, other]) {
    const receiver = store === counter ? other : counter;
    let redraws = 0;
    store.setRedrawFunction(() => { redraws += 1; });
    store.isDrawTime = false;
    store.cache += 1;
    store[ignored] += 1;
    if (store.manual.call(receiver) !== receiver || store.silent.call(receiver) !== store || redraws !== 0) {
        throw new Error("Invalid decorator binding or unexpected redraw");
    }
    store.count += 1;
    if (store.regular.call(receiver) !== store || Number(redraws) !== 2) {
        throw new Error("Expected a redraw from the observed field and another from the bound method");
    }
}
