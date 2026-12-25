import { AutoStore } from "../../../src/index.js";
import type { InputEvent } from "react";

export class ToDoAutoStore extends AutoStore {

    public currentTodo: string = "";

    public todos: { id: number; text: string }[] = [];

    private nextId = 0;

    public handleAddTodo (): void {
        this.nextId += 1;
        this.todos.push({ id: this.nextId, text: this.currentTodo });
    }

    public handleDeleteTodo (index: number): void {
        this.todos.splice(index, 1);
    }

    public handleCurrentEdit (event: InputEvent<HTMLInputElement>): void {
        this.currentTodo = event.currentTarget.value;
    }

}
