export const silentMethods = new WeakSet();

type StandardDecorator = (value: object, context: ClassMethodDecoratorContext) => void;

export const notRedraw = (): MethodDecorator & StandardDecorator => (
    target: object,
    context: string | symbol | ClassMethodDecoratorContext
): void => {
    const method: unknown = typeof context === "object" ? target : Object.getOwnPropertyDescriptor(target, context)?.value;
    if (typeof method === "function") {
        silentMethods.add(method);
    }
};
