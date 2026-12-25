import { excludedMethods, isExcludedField } from "../decorators/NotAuto.js";
import { Store } from "./Store.js";
import { silentMethods } from "../decorators/NotRedraw.js";

interface MethodMetadata {
    method: string | symbol;
    isNotRedraw: boolean;
}

const methodCache = new WeakMap<object, MethodMetadata[]>();

const getMethods = (prototype: object): MethodMetadata[] => {
    const cached = methodCache.get(prototype);
    if (cached) {
        return cached;
    }

    const methods: MethodMetadata[] = [];
    for (const method of Reflect.ownKeys(prototype)) {
        const value: unknown = Object.getOwnPropertyDescriptor(prototype, method)?.value;
        if (method !== "constructor" && typeof value === "function" && !excludedMethods.has(value)) {
            methods.push({ method, isNotRedraw: silentMethods.has(value) });
        }
    }
    methodCache.set(prototype, methods);
    return methods;
};

export class AutoStore<T extends object = object> extends Store<T> {

    protected dontObserveProperties: (string | symbol) [] = [
        // Methods
        "constructor",
        "activate",
        "update",
        "propsUpdate",
        "afterUpdate",
        "dispose",
        "setRedrawFunction",
        "redraw",
        "forceRedraw",

        // Properties
        "isDrawTime",
        "dontObserveProperties",
        "redrawFunction"

    ];

    public constructor () {
        super();
        this.injectMethods();
        // Subclass fields are initialized only after super() returns.
        queueMicrotask(() => this.injectProperties());
    }

    /**
     * Replace properties by getters and setters, inject redraw
     */
    protected injectProperties (): void {
        for (const property of Reflect.ownKeys(this)) {
            const descriptor = Object.getOwnPropertyDescriptor(this, property);
            if (
                descriptor?.configurable === true &&
                descriptor.writable === true &&
                typeof descriptor.value !== "function" &&
                !this.dontObserveProperties.includes(property) &&
                !isExcludedField(this, property)
            ) {
                let current: unknown = descriptor.value;
                Object.defineProperty(this, property, {
                    get: () => current,
                    set: (value: unknown) => {
                        if (!Object.is(current, value)) {
                            current = value;
                            this.redraw();
                        }
                    }
                });
            }
        }
    }

    /**
     * Wrap methods, inject redraw
     */
    protected injectMethods (): void {
        const prototype = Reflect.getPrototypeOf(this);
        if (prototype === null) {
            return;
        }

        for (const { method, isNotRedraw } of getMethods(prototype)) {
            const methodFunction: unknown = Object.getOwnPropertyDescriptor(prototype, method)?.value;
            if (typeof methodFunction === "function" && !this.dontObserveProperties.includes(method)) {
                Reflect.set(
                    this,
                    method,
                    (...params: unknown[]) => {
                        if (!isNotRedraw) {
                            this.redraw(); // Before method because in method can be error, how stop flow
                        }

                        const maybePromise: unknown = Reflect.apply(methodFunction, this, params);

                        if (maybePromise instanceof Promise) {
                            return maybePromise
                                .then((data: unknown) => {
                                    if (!isNotRedraw) {
                                        this.redraw();
                                    }
                                    return data;
                                })
                                .catch((error: unknown) => {
                                    if (!isNotRedraw) {
                                        this.redraw();
                                    }
                                    throw error;
                                });
                        }

                        return maybePromise;
                    }
                );
            }
        }
    }

}
