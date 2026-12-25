import { AutoStore, Store, config, notRedraw, useStore } from "../src/index.js";
import { type TestContext, describe, it } from "node:test";
import { act, renderHook } from "@testing-library/react";
import { expect } from "chai";
import { setImmediate } from "node:timers/promises";

const mockFrames = (context: TestContext): { frames: FrameRequestCallback[]; cancelled: number[] } => {
    context.mock.property(config, "isBrowser", true);
    const frames: FrameRequestCallback[] = [];
    const cancelled: number[] = [];
    context.mock.method(globalThis, "requestAnimationFrame", (callback: FrameRequestCallback) => frames.push(callback) - 1);
    context.mock.method(globalThis, "cancelAnimationFrame", (id: number) => {
        cancelled.push(id);
    });
    return { frames, cancelled };
};

const createStore = (update: () => void): Store => {
    const store = new Store();
    store.setRedrawFunction(update);
    store.isDrawTime = false;
    return store;
};

describe("Browser redraw scheduling", () => {
    it("coalesces requests independently per store", (context) => {
        const { frames } = mockFrames(context);
        const first = createStore(context.mock.fn());
        const second = createStore(context.mock.fn());
        for (let index = 0; index < 100; index += 1) {
            first.redraw();
        }
        expect(frames).to.have.length(1);
        second.redraw();
        expect(frames).to.have.length(2);
    });

    it("releases the frame when it runs", (context) => {
        const { frames } = mockFrames(context);
        const update = context.mock.fn();
        const store = createStore(update);
        store.redraw();
        expect(update.mock.callCount()).to.equal(0);
        frames[0](0);
        expect(update.mock.callCount()).to.equal(1);
        store.redraw();
        expect(frames).to.have.length(2);
    });

    it("cancels the pending frame before a forced update", (context) => {
        const { frames, cancelled } = mockFrames(context);
        const update = context.mock.fn();
        const store = createStore(update);
        store.redraw();
        store.forceRedraw();
        expect(cancelled).to.deep.equal([0]);
        expect(update.mock.callCount()).to.equal(1);
        store.redraw();
        expect(frames).to.have.length(2);
    });

    it("cancels on unmount even with an overridden dispose and ignores late redraws", async (context) => {
        const { frames, cancelled } = mockFrames(context);
        const view = renderHook(() => useStore(AutoStore), { reactStrictMode: true });
        const store = view.result.current;
        await Promise.resolve();
        context.mock.method(store, "dispose", (): void => void 0);
        store.redraw();
        view.unmount();
        store.redraw();
        expect(cancelled).to.deep.equal([0]);
        expect(frames).to.have.length(1);
    });
});

class LoadingStore extends AutoStore {

    public status = "idle";

    public items: string[] = [];

    #requestId = 0;

    @notRedraw()
    public setStatus (status: string): void {
        this.status = status;
    }

    public async load (request: Promise<string>): Promise<void> {
        this.#requestId += 1;
        const id = this.#requestId;
        this.status = "loading";
        const value = await request;
        if (id === this.#requestId) {
            this.status = value;
        }
    }

    public addItem (): void {
        this.items.push("item");
    }

}

const useLoadingView = (): { store: LoadingStore; status: string; itemCount: number } => {
    const store = useStore(LoadingStore);
    return { store, status: store.status, itemCount: store.items.length };
};

const runFrame = (frames: FrameRequestCallback[], index = 0): void => {
    expect(frames).to.have.length(index + 1);
    act(() => frames[index](index * 16));
};

describe("Async AutoStore updates", () => {
    it("does not schedule another frame when a request completes after disposal", async (context) => {
        const { frames, cancelled } = mockFrames(context);
        const view = renderHook(useLoadingView);
        await Promise.resolve();
        const { store } = view.result.current;
        const pending = store.load(setImmediate("late"));
        view.unmount();
        await pending;
        expect(store.status).to.equal("late");
        expect(cancelled).to.deep.equal([0]);
        expect(frames).to.have.length(1);
    });

    it("respects a store's latest-request-wins policy when responses arrive out of order", async (context) => {
        const { frames } = mockFrames(context);
        const view = renderHook(useLoadingView);
        await Promise.resolve();
        const { store } = view.result.current;
        const older = store.load(setImmediate("older"));
        await store.load(Promise.resolve("newer"));
        await older;
        runFrame(frames);
        expect(view.result.current.status).to.equal("newer");
        view.unmount();
    });
});

describe("AutoStore browser updates", () => {
    it("coalesces method, setter and promise notifications before the first frame", async (context) => {
        const { frames } = mockFrames(context);
        const view = renderHook(useLoadingView);
        await Promise.resolve();
        await view.result.current.store.load(Promise.resolve("ready"));
        expect(view.result.current.status).to.equal("idle");
        runFrame(frames);
        expect(view.result.current.status).to.equal("ready");
        view.unmount();
    });

    it("renders loading and completion once each when a request spans frames", async (context) => {
        const { frames } = mockFrames(context);
        const view = renderHook(useLoadingView);
        await Promise.resolve();
        const pending = view.result.current.store.load(setImmediate("ready"));
        runFrame(frames);
        expect(view.result.current.status).to.equal("loading");
        await pending;
        runFrame(frames, 1);
        expect(view.result.current.status).to.equal("ready");
        view.unmount();
    });

    it("renders a nested mutation through the wrapper without a root assignment", async (context) => {
        const { frames } = mockFrames(context);
        const view = renderHook(useLoadingView);
        await Promise.resolve();
        view.result.current.store.addItem();
        runFrame(frames);
        expect(view.result.current.itemCount).to.equal(1);
        view.unmount();
    });

    it("suppresses only the wrapper notification with @notRedraw", async (context) => {
        const { frames } = mockFrames(context);
        const view = renderHook(useLoadingView);
        await Promise.resolve();
        view.result.current.store.setStatus("idle");
        expect(frames).to.have.length(0);
        view.result.current.store.setStatus("ready");
        runFrame(frames);
        expect(view.result.current.status).to.equal("ready");
        view.unmount();
    });
});
