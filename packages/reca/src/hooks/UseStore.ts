/* eslint-disable @eslint-react/rules-of-hooks */
/* eslint-disable react-hooks/rules-of-hooks */
import type { Store } from "../stores/Store.js";
import { useClientStore } from "./UseClientStore.js";
import { useServerStore } from "./UseServerStore.js";

/**
 * Todo: add DI here
 *
 * @param store
 * @param props
 * @returns
 */
export const useStore = <P extends object, T extends Store<P>>(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    store: new (...params: any[]) => T,
    props?: P
): T => {
    if (typeof window !== "undefined") {
        return useClientStore<P, T>(store, props);
    }
    return useServerStore<P, T>(store, props);
};

/**
 * Activate the server store explicitly. On the client, the mount effect owns activation.
 * The returned promise does not wait for background work started by activate().
 */
export const useStoreAsync = async <P extends object, T extends Store<P>>(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    store: new (...params: any[]) => T,
    props?: P
): Promise<T> => {
    if (typeof window !== "undefined") {
        return Promise.resolve(useClientStore<P, T>(store, props));
    }

    const instance = useServerStore<P, T>(store, props);
    const serverStore: Store = instance;
    serverStore.activate(props ?? {});
    return instance;
};
