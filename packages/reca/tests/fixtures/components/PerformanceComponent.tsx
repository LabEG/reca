import { ToDoAutoStore } from "../stores/ToDoAutoStore.js";
import { ToDoStore } from "../stores/ToDoStore.js";
import { useStore } from "../../../src/index.js";

export const StoreComponent = (): string => useStore(ToDoStore).currentTodo;

export const AutoStoreComponent = (): string => useStore(ToDoAutoStore).currentTodo;
