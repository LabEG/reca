import * as React from "react";
import type { ClassConstructor } from "first-di/dist/typings/class-constructor.js";
import type { Store } from "../stores/Store.js";
import { createStore } from "./UseServerStore.js";

const emptyProps = Object.freeze({});

// A suspended render may never commit. Do not rely on an effect to release the guard.
const guardRender = (store: Store): void => {
    store.isDrawTime = true;
    queueMicrotask(() => {
        store.isDrawTime = false;
    });
};

const runEffect = (store: Store, effect: () => void): void => {
    store.isDrawTime = true;
    try {
        effect();
    } finally {
        store.isDrawTime = false;
    }
};

export const useClientStore = <P extends object, T extends Store<P>>(
    storeClass: ClassConstructor<T>,
    props?: P
): T => {
    const [, redraw] = React.useReducer((version: number) => version + 1, 0);
    const [binding] = React.useState(() => {
        const instance = createStore(storeClass, props);
        const store: Store = instance;
        let previousProps: object | null = null;

        return {
            instance,
            mount (): () => void {
                store.setRedrawFunction(redraw);
                runEffect(store, () => store.activate(props ?? emptyProps));
                return (): void => {
                    store.setRedrawFunction();
                    store.dispose(props ?? emptyProps);
                };
            },
            beforeRender (nextProps: object): boolean {
                if (previousProps === null) {
                    return false;
                }
                guardRender(store);
                store.update(nextProps);
                if (previousProps !== nextProps) {
                    store.propsUpdate(nextProps);
                }
                return true;
            },
            afterRender (nextProps: object, isUpdate: boolean): void {
                previousProps = nextProps;
                if (isUpdate) {
                    runEffect(store, () => store.afterUpdate(nextProps));
                }
            }
        };
    });

    const currentProps = props ?? emptyProps;
    const isUpdate = binding.beforeRender(currentProps);
    React.useEffect(() => binding.mount(), [binding]);
    React.useEffect(() => {
        binding.afterRender(currentProps, isUpdate);
    });

    return binding.instance;
};
