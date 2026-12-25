const excludedFields = new WeakMap<object, Set<string | symbol>>();
export const excludedMethods = new WeakSet();

const excludeField = (target: object, key: string | symbol): void => {
    const fields = excludedFields.get(target) ?? new Set<string | symbol>();
    fields.add(key);
    excludedFields.set(target, fields);
};

export const isExcludedField = (target: object, key: string | symbol): boolean => {
    // Legacy decorators register on the prototype, standard initializers on the instance.
    let owner: object | null = target;
    while (owner !== null) {
        if (excludedFields.get(owner)?.has(key) === true) {
            return true;
        }
        owner = Reflect.getPrototypeOf(owner);
    }
    return false;
};

type StandardContext = ClassMethodDecoratorContext | ClassFieldDecoratorContext<object>;
type StandardDecorator = (value: object | undefined, context: StandardContext) => void;

export const notAuto = (): MethodDecorator & PropertyDecorator & StandardDecorator => (
    target: object | undefined,
    context: string | symbol | StandardContext
): void => {
    if (typeof context === "object") {
        if (context.kind === "field") {
            context.addInitializer(function exclude (this: object): void {
                excludeField(this, context.name);
            });
        } else if (typeof target === "function") {
            excludedMethods.add(target);
        }
    } else if (target) {
        const method: unknown = Object.getOwnPropertyDescriptor(target, context)?.value;
        if (typeof method === "function") {
            excludedMethods.add(method);
        } else {
            excludeField(target, context);
        }
    }
};
