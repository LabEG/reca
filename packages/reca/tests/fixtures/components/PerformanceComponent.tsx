import { ToDoAutoStore } from "../stores/ToDoAutoStore.js";
import { ToDoStore } from "../stores/ToDoStore.js";
import { useStore } from "../../../src/index.js";

export const StoreComponent = (): number => useStore(ToDoStore).todos.length;

export const AutoStoreComponent = (): number => useStore(ToDoAutoStore).todos.length;
