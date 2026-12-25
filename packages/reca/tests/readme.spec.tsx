import { describe, it } from "node:test";
import { fireEvent, render } from "@testing-library/react";
import { SpaceXComponent } from "./fixtures/components/SpaceXComponent.js";
import { ToDoComponent } from "./fixtures/components/ToDoComponent.js";
import { expect } from "chai";

describe("Readme samples must work", () => {
    it("todo sample must add and delete todo items", () => {
        const comp = render(<ToDoComponent />);

        // Todos list empty
        expect(comp.container.querySelector(".todos-list")?.outerHTML).to.equal("<div class=\"todos-list\"></div>");

        // Inputs created
        expect(comp.container.querySelector(".todos-input")?.innerHTML).to.equal("<input value=\"\"><button type=\"button\">add</button>");

        // Input todo
        fireEvent.input(comp.getByRole("textbox"), { target: { value: "First ToDo" } });

        fireEvent.click(comp.getByRole("button", { name: "add" }));

        // Check first todo
        expect(comp.container.querySelector(".todo")?.textContent).to.equal("First ToDoX");

        // Remove todo
        fireEvent.click(comp.getByRole("button", { name: "X" }));

        // Check list empty
        expect(comp.container.querySelector(".todos-list")?.outerHTML).to.equal("<div class=\"todos-list\"></div>");
    });

    it("SpaceX sample must resolve di and show info from service", async () => {
        const comp = render(<SpaceXComponent />);

        await comp.findByText("Company: SpaceX", {}, { timeout: 5000 });

        expect(comp.container.innerHTML).to.equal("<div><p>Company: SpaceX</p><p>Founder: Elon Musk</p></div>");
    });
});
