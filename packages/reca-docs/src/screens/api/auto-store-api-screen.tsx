"use client";

import { DocContent } from "../../components/doc-content/doc-content.js";
import type { JSX } from "react";

const content = (
    <DocContent>
        <h1>AutoStore API</h1>
        <p>
            <code>AutoStore</code> is the primary store base class in ReCA. It uses
            setters on root properties and method wrappers to request
            component re-renders.
        </p>

        <h2>Import</h2>
        <pre><code>{"import { AutoStore } from \"reca\";"}</code></pre>

        <h2>Class Definition</h2>
        <pre><code>{`declare class AutoStore<T extends object = object> extends Store<T> {
    activate(props: T): void;
    dispose(props: T): void;
}`}</code></pre>

        <h2>Lifecycle Methods</h2>
        <table>
            <thead>
                <tr>
                    <th>Method</th>
                    <th>Description</th>
                    <th>React Equivalent</th>
                </tr>
            </thead>
            <tbody>
                <tr>
                    <td><code>activate(props)</code></td>
                    <td>Called synchronously after mount. StrictMode may repeat activation and cleanup.</td>
                    <td><code>useEffect(fn, [])</code></td>
                </tr>
                <tr>
                    <td><code>dispose(props)</code></td>
                    <td>Called when the component unmounts. Use for cleanup.</td>
                    <td><code>useEffect(() =&gt; fn, [])</code> cleanup</td>
                </tr>
            </tbody>
        </table>

        <h2>Reactivity</h2>
        <p>
            Setters are installed on eligible <strong>root properties</strong> in a microtask after construction.
            They compare values with <code>Object.is</code>. Nested mutations do not trigger setters;
            in this example the wrapped <code>examples()</code> method itself requests a redraw.
        </p>

        <h3>Reactive Operations</h3>
        <pre><code>{`class ExampleStore extends AutoStore {
    public count: number = 0;
    public items: string[] = [];
    public user: { name: string } = { name: "" };

    public examples(): void {
        this.count = 5;                // ✅ Triggers re-render
        this.count++;                  // ✅ Triggers re-render
        this.items.push("new");        // No setter notification
        this.items = [...this.items];  // ✅ Triggers re-render
        this.items.splice(0, 1);       // No setter notification
        this.user.name = "Alice";      // No setter notification
    }
}`}</code></pre>

        <h3>Non-Reactive Properties</h3>
        <p>
            TypeScript <code>private</code> and <code>protected</code> do <strong>not</strong> prevent observation.
            Use a native private field or <code>@notAuto()</code> to exclude a field:
        </p>

        <pre><code>{`import { AutoStore, notAuto } from "reca";

class ExampleStore extends AutoStore {
    #internalState: number = 0;    // Not reactive
    @notAuto()
    protected cache: Map<string, any> = new Map(); // Not reactive
}`}</code></pre>

        <h2>Dependency Injection</h2>
        <p>
            Inject services via the constructor. The DI container resolves them automatically:
        </p>

        <pre><code>{`import "reflect-metadata";
import { AutoStore, reflection } from "reca";

@reflection
export class UserStore extends AutoStore {
    public user: IUser | null = null;

    constructor(
        private readonly userService: UserService,
        private readonly authService: AuthService,
    ) {
        super();
    }

    public activate(): void {
        void this.load().catch(console.error);
    }

    private async load(): Promise<void> {
        this.user = await this.userService.getCurrent();
    }
}`}</code></pre>

        <h2>Usage with useStore</h2>
        <pre><code>{`import { useStore } from "reca";
import { UserStore } from "../stores/user.store";

const UserProfile = () => {
    const store = useStore(UserStore);
    // store is fully typed as UserStore
    return <div>{store.user?.name}</div>;
};`}</code></pre>

        <h2>Passing Props to Store</h2>
        <p>
            You can pass component props to a store using the second argument of <code>useStore</code>:
        </p>

        <pre><code>{`class ItemStore extends AutoStore<{ itemId: number }> {
    public item: IItem | null = null;

    constructor() {
        super();
    }

    public activate(props: { itemId: number }): void {
        void this.load(props).catch(console.error);
    }

    private async load(props: { itemId: number }): Promise<void> {
        this.item = await fetch(\`/api/items/\${props.itemId}\`).then(r => r.json());
    }
}

const ItemCard = ({ itemId }: { itemId: number }) => {
    const store = useStore(ItemStore, { itemId });
    return <div>{store.item?.name}</div>;
};`}</code></pre>
    </DocContent>
);

export const AutoStoreApiScreen = (): JSX.Element => content;
