import { AutoStore, useStore } from "../src/index.js";
import { describe, it } from "node:test";
import type { JSX } from "react";
import { expect } from "chai";
import { render } from "@testing-library/react";

interface LoadingProps {
    request: Promise<string>;
}

class LoadingStore extends AutoStore<LoadingProps> {

    public message = "Loading";

    public override activate (props: LoadingProps): void {
        void this.load(props.request);
    }

    private async load (request: Promise<string>): Promise<void> {
        try {
            this.message = await request;
        } catch {
            this.message = "Failed";
        }
    }

}

const LoadingView = (props: LoadingProps): JSX.Element => {
    const store = useStore(LoadingStore, props);
    return <div>{store.message}</div>;
};

describe("Async work started by synchronous AutoStore.activate", () => {
    it("renders the result assigned after await without a manual redraw", async () => {
        const view = render(<LoadingView request={Promise.resolve("Loaded")} />);
        expect(view.container.textContent).to.equal("Loading");
        await view.findByText("Loaded");
        view.unmount();
    });

    it("renders the error state handled by the store", async () => {
        const request = Promise.reject<string>(new Error("Load failed"));
        const view = render(<LoadingView request={request} />);
        await view.findByText("Failed");
        view.unmount();
    });
});
