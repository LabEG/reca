import { AutoStore, notAuto } from "../src/index.js";
import { describe, it } from "node:test";
import { LiveCycleAutoStore } from "./fixtures/stores/LiveCycleAutoStore.js";
import { expect } from "chai";

class CounterStore extends AutoStore {

    public count = 0;

    @notAuto()
    public readCount (): number {
        return this.count;
    }

    public override redraw (): void {
        super.redraw();
    }

    public increment (): void {
        this.count += 1;
    }

}

describe("AutoStore method wrappers", () => {
    it("reuses prototype metadata without sharing bound methods or state", (context) => {
        const first = new CounterStore();
        const ownKeys = context.mock.method(Reflect, "ownKeys");
        const second = new CounterStore();
        expect(ownKeys.mock.callCount()).to.equal(0);
        first.increment.call(second);
        expect(first.readCount()).to.equal(1);
        expect(second.readCount()).to.equal(0);
        expect(second).not.to.have.own.property("readCount");
    });

    it("uses the current method implementation even after warming the cache", (context) => {
        const first = new CounterStore();
        const increment = context.mock.method(CounterStore.prototype, "increment");
        const second = new CounterStore();
        second.increment.call(first);
        expect(increment.mock.callCount()).to.equal(1);
        expect(second.readCount()).to.equal(1);
        expect(first.readCount()).to.equal(0);
    });

    it("preserves the constructor and lifecycle methods", (context) => {
        const store = new LiveCycleAutoStore({ onLivecycleChange: context.mock.fn() });
        expect(store.constructor).to.equal(LiveCycleAutoStore);
        for (const method of ["activate", "update", "propsUpdate", "afterUpdate", "dispose"]) {
            expect(store).not.to.have.own.property(method);
        }
    });

    it("leaves @notAuto methods on the prototype", () => {
        const store = new CounterStore();
        expect(store).not.to.have.own.property("readCount");
    });

    it("calls an overridden redraw once for a regular method without recursion", (context) => {
        const store = new CounterStore();
        const redraw = context.mock.fn();
        store.setRedrawFunction(redraw);
        store.isDrawTime = false;
        store.increment();
        expect(store.readCount()).to.equal(1);
        expect(redraw.mock.callCount()).to.equal(1);
    });
});
