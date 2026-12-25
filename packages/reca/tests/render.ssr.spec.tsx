import { AutoStore, reflection, useStore } from "../src/index.js";
import { type TestContext, describe, it } from "node:test";
import type { JSX } from "react";
import { expect } from "chai";
import { renderToString } from "react-dom/server";

interface CounterProps {
    onCreate: (store: CounterStore) => void;
}

@reflection
class CounterStore extends AutoStore<CounterProps> {

    public count = 1;

    public constructor (props: CounterProps) {
        super();
        props.onCreate(this);
    }

}

const Counter = (props: CounterProps): JSX.Element => {
    const store = useStore(CounterStore, props);
    return <span>{store.count}</span>;
};

const hydrate = async (context: TestContext, element: JSX.Element, html: string): Promise<HTMLDivElement> => {
    await import("global-jsdom/register");
    const { render } = await import("@testing-library/react/pure.js");
    const container = document.createElement("div");
    container.innerHTML = html;
    const node = container.firstChild;
    const view = render(element, {
        container,
        hydrate: true,
        onRecoverableError (error): never {
            throw error;
        }
    });
    context.after(() => view.unmount());
    expect(container.firstChild).to.equal(node);
    expect(container.innerHTML).to.equal(html);
    return container;
};

describe("Isomorphic useStore", () => {
    it("isolates server renders without a DOM or client lifecycle", async (context) => {
        expect([typeof window, typeof document]).to.deep.equal(["undefined", "undefined"]);
        const onCreate = context.mock.fn<CounterProps["onCreate"]>();
        const activate = context.mock.method(CounterStore.prototype, "activate");
        const element = <Counter onCreate={onCreate} />;
        expect(renderToString(element)).to.equal("<span>1</span>");
        await Promise.resolve();
        onCreate.mock.calls[0].arguments[0].count = 2;
        expect(renderToString(element)).to.equal("<span>1</span>");
        expect(onCreate.mock.calls[1].arguments[0]).not.to.equal(onCreate.mock.calls[0].arguments[0]);
        expect(activate.mock.callCount()).to.equal(0);
    });

    it("hydrates the server node and updates it after the observation microtask", async (context) => {
        const onCreate = context.mock.fn<CounterProps["onCreate"]>();
        const element = <Counter onCreate={onCreate} />;
        const html = renderToString(element);
        const container = await hydrate(context, element, html);
        expect(container.innerHTML).to.equal(html);
        const { act } = await import("@testing-library/react/pure.js");
        act(() => {
            onCreate.mock.calls[1].arguments[0].count = 3;
        });
        expect(container.textContent).to.equal("3");
        expect(onCreate.mock.calls[0].arguments[0].count).to.equal(1);
    });
});
