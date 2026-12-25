import { describe, it } from "node:test";
import { TestAutoStoreComponent } from "./fixtures/components/TestAutoStoreComponent.js";
import { TestStoreComponent } from "./fixtures/components/TestStoreComponent.js";
import { expect } from "chai";
import { render } from "@testing-library/react";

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
