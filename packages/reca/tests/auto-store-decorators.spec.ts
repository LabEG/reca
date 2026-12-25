import { AutoStore, notAuto, notRedraw } from "../src/index.js";
import { describe, it } from "node:test";
import { expect } from "chai";
import { rejects } from "node:assert/strict";

class HandlerStore extends AutoStore {

    @notAuto()
    public manual<T> (action: (store: HandlerStore) => T): T {
        return action(this);
    }

    @notRedraw()
    public silent<T> (action: (store: HandlerStore) => T): T {
        return action(this);
    }

    public regular<T> (action: (store: HandlerStore) => T): T {
        return action(this);
    }

}

const cases = [
    { method: "regular", bound: true, redraws: 1 },
    { method: "manual", bound: false, redraws: 0 },
    { method: "silent", bound: true, redraws: 0 }
] as const;

for (const { method, bound, redraws } of cases) {
    describe(`AutoStore.${method}`, () => {
        it("preserves the result and uses the expected receiver", (context) => {
            const store = new HandlerStore();
            const other = new HandlerStore();
            const redraw = context.mock.method(store, "redraw");
            const result = store[method].call(other, (receiver) => receiver);
            expect(result).to.equal(bound ? store : other);
            expect(redraw.mock.callCount()).to.equal(redraws);
        });

        it("propagates the original synchronous error", (context) => {
            const store = new HandlerStore();
            const redraw = context.mock.method(store, "redraw");
            const failure = new Error("sync failure");
            expect(() => store[method](() => {
                throw failure;
            })).to.throw(failure);
            expect(redraw.mock.callCount()).to.equal(redraws);
        });

        it("preserves the resolved value and redraws only when enabled", async (context) => {
            const store = new HandlerStore();
            const redraw = context.mock.method(store, "redraw");
            const result = store[method](async (receiver) => Promise.resolve(receiver));
            expect(redraw.mock.callCount()).to.equal(redraws);
            expect(await result).to.equal(store);
            expect(redraw.mock.callCount()).to.equal(redraws * 2);
        });

        it("propagates the original rejection and redraws only when enabled", async (context) => {
            const store = new HandlerStore();
            const redraw = context.mock.method(store, "redraw");
            const failure = new Error("async failure");
            const result = store[method](async () => Promise.reject(failure));
            expect(redraw.mock.callCount()).to.equal(redraws);
            await rejects(result, (error: unknown) => error === failure);
            expect(redraw.mock.callCount()).to.equal(redraws * 2);
        });
    });
}
