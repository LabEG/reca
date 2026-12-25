import type { ClassConstructor } from "first-di";
import type { Store } from "../stores/Store.js";
import { config } from "../config.js";

const isDependency = (param: unknown): param is ClassConstructor<object> => (
    typeof param === "function" && "prototype" in param && param.prototype !== Object.prototype
);

export const createStore = <P extends object, T extends Store<P>>(
    storeClass: ClassConstructor<T>,
    props?: P
): T => {
    // Only legacy constructor injection needs the optional reflect-metadata API.
    const reflection = Reflect as typeof Reflect & { getMetadata?: (key: string, target: object) => unknown };
    const metadata = reflection.getMetadata?.("design:paramtypes", storeClass);
    const constructorParams: unknown[] = Array.isArray(metadata) ? metadata : [];

    // TypeScript emits Object for props interfaces rather than a DI constructor.
    const resolvedParams = constructorParams.map((param) => (
        isDependency(param) ? config.di.resolver(param) : props
    ));

    return Reflect.construct(storeClass, resolvedParams);
};

export { createStore as useServerStore };
