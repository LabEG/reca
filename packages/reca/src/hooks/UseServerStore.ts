import type { ClassConstructor } from "first-di/dist/typings/class-constructor.js";
import type { Store } from "../stores/Store.js";
import { config } from "../config.js";

const isDependency = (param: unknown): param is ClassConstructor<object> => (
    typeof param === "function" && "prototype" in param && param.prototype !== Object.prototype
);

export const createStore = <P extends object, T extends Store<P>>(
    storeClass: ClassConstructor<T>,
    props?: P
): T => {
    const metadata: unknown = Reflect.getMetadata("design:paramtypes", storeClass);
    const constructorParams: unknown[] = Array.isArray(metadata) ? metadata : [];

    // TypeScript emits Object for props interfaces rather than a DI constructor.
    const resolvedParams = constructorParams.map((param) => (
        isDependency(param) ? config.di.resolver(param) : props
    ));

    return Reflect.construct(storeClass, resolvedParams);
};

export { createStore as useServerStore };
