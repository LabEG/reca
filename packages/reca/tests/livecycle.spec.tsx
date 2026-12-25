import { Store, useStore } from "../src/index.js";
import { act, render, renderHook } from "@testing-library/react";
import { describe, it } from "node:test";
import { startTransition, use, useState } from "react";
import { TestAutoStoreComponent } from "./fixtures/components/TestAutoStoreComponent.js";
import { TestStoreComponent } from "./fixtures/components/TestStoreComponent.js";
import { expect } from "chai";

describe("Store lifecycle", () => {
    for (const Component of [TestStoreComponent, TestAutoStoreComponent]) {
        it(Component.name, (context) => {
            const onLivecycleChange = context.mock.fn<(state: string) => void>();
            const comp = render(<Component onLivecycleChange={onLivecycleChange} />);

            // The store changes during activate and afterUpdate without redrawing the view.
            expect(comp.container.innerHTML).to.equal("<div>init constructor</div>");
            expect(onLivecycleChange.mock.callCount()).to.equal(2);

            comp.rerender(<Component onLivecycleChange={onLivecycleChange} />);
            expect(comp.container.innerHTML).to.equal("<div>init constructor activate update</div>");
            expect(onLivecycleChange.mock.callCount()).to.equal(4);

            comp.unmount();
            expect(comp.container.innerHTML).to.equal("");
            expect(onLivecycleChange.mock.calls.map((call) => call.arguments[0])).to.deep.equal([
                "init constructor",
                "init constructor activate",
                "init constructor activate update",
                "init constructor activate update afterUpdate",
                "init constructor activate update afterUpdate dispose"
            ]);
        });
    }
});

describe("Store props updates", () => {
    it("updates without calling propsUpdate on an internal redraw without props", (context) => {
        const view = renderHook(() => useStore(Store));
        const store = view.result.current;
        const update = context.mock.method(store, "update");
        const propsUpdate = context.mock.method(store, "propsUpdate");
        act(() => store.redraw());
        expect(update.mock.callCount()).to.equal(1);
        expect(propsUpdate.mock.callCount()).to.equal(0);
        view.unmount();
    });

    it("compares props by reference, not by value", (context) => {
        const initialProps = { id: 1 };
        const view = renderHook((props) => useStore(Store, props), { initialProps });
        const propsUpdate = context.mock.method(view.result.current, "propsUpdate");
        view.rerender(initialProps);
        expect(propsUpdate.mock.callCount()).to.equal(0);
        const nextProps = { ...initialProps };
        view.rerender(nextProps);
        expect(propsUpdate.mock.callCount()).to.equal(1);
        expect(propsUpdate.mock.calls[0].arguments[0]).to.equal(nextProps);
        view.unmount();
    });
});

const pending = new Promise<never>(() => { /* Keep the transition suspended. */ });

describe("React lifecycle boundaries", () => {
    it("pairs each StrictMode activation with cleanup of the same subscription", (context) => {
        const events: string[] = [];
        context.mock.method(Store.prototype, "activate", () => events.push("activate"));
        context.mock.method(Store.prototype, "dispose", () => events.push("dispose"));
        const view = renderHook(() => useStore(Store), { reactStrictMode: true });
        expect(events).to.deep.equal(["activate", "dispose", "activate"]);
        const update = context.mock.method(view.result.current, "afterUpdate");
        act(() => view.result.current.redraw());
        expect(update.mock.callCount()).to.equal(1);
        view.unmount();
        expect(events).to.deep.equal(["activate", "dispose", "activate", "dispose"]);
    });

    it("disposes the activation props rather than the last update props", (context) => {
        const initialProps = { id: 1 };
        const view = renderHook((props) => useStore(Store, props), { initialProps });
        const dispose = context.mock.method(view.result.current, "dispose");
        view.rerender({ id: 2 });
        view.unmount();
        expect(dispose.mock.calls[0].arguments[0]).to.equal(initialProps);
    });

    it("keeps the committed store responsive when a transition suspends", async (context) => {
        const view = renderHook(() => {
            const [paused, setPaused] = useState(false);
            const store = useStore(Store);
            if (paused) {
                use(pending);
            }
            return { store, setPaused };
        });
        const { store, setPaused } = view.result.current;
        const update = context.mock.method(store, "update");
        const afterUpdate = context.mock.method(store, "afterUpdate");
        await act(async () => {
            startTransition(() => setPaused(true));
            await Promise.resolve();
        });
        expect(update.mock.callCount()).to.be.greaterThan(0);
        expect(afterUpdate.mock.callCount()).to.equal(0);
        await act(async () => {
            store.redraw();
            await Promise.resolve();
        });
        expect(afterUpdate.mock.callCount()).to.equal(1);
        view.unmount();
    });
});
