import { Store, useStore, useStoreAsync } from "../src/index.js";
import { describe, it } from "node:test";
import { expect } from "chai";
import { renderHook } from "@testing-library/react";

class ActivationStore extends Store {

    public activations: object[] = [];

    public override activate (props: object): void {
        this.activations.push(props);
    }

}

describe("useStoreAsync", () => {
    it("activates only the async server store and forwards props", async (context) => {
        context.mock.property(globalThis, "window", void 0);
        const props = { id: 1 };
        const syncStore = useStore(ActivationStore, props);
        const store = await useStoreAsync(ActivationStore, props);
        expect(syncStore.activations).to.deep.equal([]);
        expect(store.activations).to.have.length(1);
        expect(store.activations[0]).to.equal(props);
    });

    it("passes empty props to server activation by default", async (context) => {
        context.mock.property(globalThis, "window", void 0);
        const store = await useStoreAsync(ActivationStore);
        expect(store.activations).to.deep.equal([{}]);
    });

    it("leaves client activation to the mount effect", async () => {
        const props = { id: 1 };
        const view = renderHook(() => ({ store: useStoreAsync(ActivationStore, props) }));
        const store = await view.result.current.store;
        view.rerender();
        expect(await view.result.current.store).to.equal(store);
        expect(store.activations).to.deep.equal([props]);
        view.unmount();
    });
});
