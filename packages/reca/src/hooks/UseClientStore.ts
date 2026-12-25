import * as React from "react";
import type { ClassConstructor } from "first-di/dist/typings/class-constructor.js";
import type { Store } from "../stores/Store.js";
import { createStore } from "./UseServerStore.js";

export const useClientStore = <P extends object, T extends Store<P>>(
    storeClass: ClassConstructor<T>,
    props?: P
): T => {
    const [, redraw] = React.useReducer((version: number) => version + 1, 0);
    const [binding] = React.useState(() => {
        const instance = createStore(storeClass, props);
        instance.setRedrawFunction(redraw);

        const store: Store = instance;
        let previousProps: object | null = null;

        return {
            instance,
            mount (): () => void {
                store.activate(props ?? {});
                return (): void => store.dispose(props ?? {});
            },
            beforeRender (nextProps: object): boolean {
                store.isDrawTime = true;
                if (previousProps === null) {
                    return false;
                }
                store.update(nextProps);
                if (previousProps !== nextProps) {
                    store.propsUpdate(nextProps);
                }
                return true;
            },
            afterRender (nextProps: object, isUpdate: boolean): void {
                previousProps = nextProps;
                if (isUpdate) {
                    store.afterUpdate(nextProps);
                }
                store.isDrawTime = false;
            }
        };
    });

    const currentProps = props ?? {};
    const isUpdate = binding.beforeRender(currentProps);
    React.useEffect(() => binding.mount(), [binding]);
    React.useEffect(() => {
        binding.afterRender(currentProps, isUpdate);
    });

    return binding.instance;
};
