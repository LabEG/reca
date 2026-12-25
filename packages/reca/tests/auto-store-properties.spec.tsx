import { AutoStore, notAuto, useStore } from "../src/index.js";
import { act, renderHook } from "@testing-library/react";
import { describe, it } from "node:test";
import { createStore } from "../src/hooks/UseServerStore.js";
import { expect } from "chai";

const token = Symbol("token");

class CounterStore extends AutoStore {

    @notAuto()
    public ignored = 0;

    public count = 0;

    public declare late: number;

    public [token] = 0;

    public items: number[] = [];

    public increment = (): void => {
        this.count += 1;
    };

    public addItem (): void {
        this.items.push(this.count);
    }

}

describe("AutoStore initialization", () => {
    const factories = {
        direct: (): CounterStore => new CounterStore(),
        server: (): CounterStore => createStore(CounterStore)
    };
    for (const [name, create] of Object.entries(factories)) {
        it(`observes fields after a microtask: ${name}`, async (context) => {
            const store = create();
            const redraw = context.mock.method(store, "redraw");
            store.count = 1;
            await Promise.resolve();
            expect(store.count).to.equal(1);
            expect(redraw.mock.callCount()).to.equal(0);
            store.count = 2;
            expect(redraw.mock.callCount()).to.equal(1);
        });
    }

    it("updates the rendered value on direct assignment and from an arrow handler", async () => {
        const view = renderHook(() => {
            const store = useStore(CounterStore);
            return { store, count: store.count };
        });
        const { store } = view.result.current;
        await Promise.resolve();
        act(() => {
            store.count = 3;
        });
        expect(view.result.current.count).to.equal(3);
        act(store.increment);
        expect(view.result.current.count).to.equal(4);
        view.unmount();
    });
});

describe("AutoStore root properties", () => {
    it("ignores internal, decorated and late-added fields", async (context) => {
        const store = new CounterStore();
        const redraw = context.mock.method(store, "redraw");
        await Promise.resolve();
        store.isDrawTime = false;
        store.setRedrawFunction(context.mock.fn<() => void>());
        store.ignored = 1;
        store.late = 1;
        expect(redraw.mock.callCount()).to.equal(0);
    });

    it("uses Object.is for changes to symbol properties", async (context) => {
        const store = new CounterStore();
        const redraw = context.mock.method(store, "redraw");
        await Promise.resolve();
        store[token] = Number.NaN;
        expect(redraw.mock.callCount()).to.equal(1);
        store[token] = Number.NaN;
        expect(redraw.mock.callCount()).to.equal(1);
    });

    it("preserves accessors, locked properties and method wrappers", async (context) => {
        const store = new CounterStore();
        const getter = context.mock.fn(() => 1);
        Object.defineProperty(store, "computed", { configurable: true, get: getter });
        Object.defineProperty(store, "locked", { value: 1, writable: true });
        await Promise.resolve();
        expect(getter.mock.callCount()).to.equal(0);
        expect(Object.getOwnPropertyDescriptor(store, "computed")).to.have.property("get", getter);
        expect(Object.getOwnPropertyDescriptor(store, "locked")?.value).to.equal(1);
        expect(Object.getOwnPropertyDescriptor(store, "addItem")).not.to.have.property("set");
    });

    it("redraws for wrapped methods but not for direct nested mutations", async (context) => {
        const store = new CounterStore();
        const redraw = context.mock.method(store, "redraw");
        await Promise.resolve();
        store.items.push(1);
        expect(redraw.mock.callCount()).to.equal(0);
        store.addItem();
        expect(redraw.mock.callCount()).to.equal(1);
    });
});
