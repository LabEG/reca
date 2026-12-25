import "reflect-metadata";
import { Store } from "./Store.js";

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
                Reflect.getMetadata("reca:notAuto", this, property) !== true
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

        for (const method of Reflect.ownKeys(prototype)) {
            const methodFunction: unknown = Object.getOwnPropertyDescriptor(prototype, method)?.value;
            const isNotAuto: unknown = Reflect.getMetadata("reca:notAuto", this, method);

            if (
                typeof methodFunction === "function" &&
                !this.dontObserveProperties.includes(method) &&
                isNotAuto !== true
            ) {
                const isNotRedraw = Reflect.getMetadata("reca:notRedraw", this, method) as unknown;

                Reflect.set(
                    this,
                    method,
                    (...params: unknown[]) => {
                        if (isNotRedraw !== true) {
                            this.redraw(); // Before method because in method can be error, how stop flow
                        }

                        const maybePromise: unknown = Reflect.apply(methodFunction, this, params);

                        if (maybePromise instanceof Promise) {
                            return maybePromise
                                .then((data: unknown) => {
                                    if (isNotRedraw !== true) {
                                        this.redraw();
                                    }
                                    return data;
                                })
                                .catch((error: unknown) => {
                                    if (isNotRedraw !== true) {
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
