import { AutoStoreComponent, StoreComponent } from "./fixtures/components/PerformanceComponent.js";
import { describe, it } from "node:test";
import { createElement } from "react";
import { expect } from "chai";
import { render } from "@testing-library/react";

describe("Store components", () => {
    for (const component of [StoreComponent, AutoStoreComponent]) {
        it(`mounts 1000 instances of ${component.name}`, () => {
            const components = Array.from({ length: 1000 }, (value, key) => createElement(component, { key }));
            const view = render(components);
            expect(view.container.textContent).to.equal("0".repeat(components.length));
            view.unmount();
        });
    }
});
