import { AutoStoreComponent, StoreComponent } from "./fixtures/components/PerformanceComponent.js";
import { describe, it } from "node:test";
import { createElement } from "react";
import { expect } from "chai";
import { render } from "@testing-library/react";

const ids = Array.from({ length: 1000 }, (value, id) => id);

const measureMount = (component: typeof StoreComponent): number => {
    const components = ids.map((id) => createElement(component, { key: id }));
    const start = performance.now();
    const view = render(components);
    const duration = performance.now() - start;
    view.unmount();
    return duration;
};

describe("Store component must work fast", () => {
    it("mounts 1000 instances of each store within budget", () => {
        expect(measureMount(StoreComponent)).to.be.lessThan(80);
        expect(measureMount(AutoStoreComponent)).to.be.lessThan(160);
    });
});
