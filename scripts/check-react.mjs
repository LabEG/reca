import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { resolve } from "node:path";

const requirePeer = createRequire(resolve(process.argv[2], "package.json"));
const React = requirePeer("react");
const renderer = requirePeer("react-test-renderer");
const { Store, useStore } = requirePeer("reca");
assert.equal(React.version, process.argv[3]);

class CounterStore extends Store {

    count = 0;

    increment () {
        this.count += 1;
        this.redraw();
    }

}

// Select the client hook in the isolated renderer process, without a DOM.
globalThis.window = {};
const Counter = () => {
    const store = useStore(CounterStore);
    return React.createElement("button", { onClick: () => store.increment() }, store.count);
};

let view = null;
renderer.act(() => {
    view = renderer.create(React.createElement(Counter));
});
assert.deepEqual(view.toJSON().children, ["0"]);
renderer.act(view.root.findByType("button").props.onClick);
assert.deepEqual(view.toJSON().children, ["1"]);
renderer.act(() => view.unmount());
process.stdout.write(`React ${React.version}: useStore mount, redraw and unmount passed\n`);
