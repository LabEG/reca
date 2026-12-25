import type { JSX } from "react";
import { ToDoAutoStore } from "../stores/ToDoAutoStore.js";
import { useStore } from "../../../src/index.js";

export const ToDoComponent = (): JSX.Element => {
    const store = useStore(ToDoAutoStore);

    return (
        <div className="todos">
            <div className="todos-list">
                {
                    store.todos.map((todo, index) => (
                        <div
                            className="todo"
                            key={todo.id}
                        >
                            {todo.text}

                            <button
                                className="todo-delete"
                                onClick={(): void => store.handleDeleteTodo(index)}
                                type="button"
                            >
                                X
                            </button>
                        </div>
                    ))
                }
            </div>

            <div className="todos-input">
                <input
                    onInput={(event): void => store.handleCurrentEdit(event)}
                    value={store.currentTodo}
                />

                <button
                    onClick={(): void => store.handleAddTodo()}
                    type="button"
                >
                    add
                </button>
            </div>
        </div>
    );
};
