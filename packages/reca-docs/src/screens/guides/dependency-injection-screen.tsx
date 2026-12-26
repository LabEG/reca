"use client";

import { Alert } from "@mui/material";
import { DocContent } from "../../components/doc-content/doc-content.js";
import type { JSX } from "react";

const content = (
    <DocContent>
        <h1>Dependency Injection</h1>
        <p>
            Choose how your store obtains services. Both modes use the same <code>useStore</code> hook.
            ReCA decorators <code>@notAuto()</code> and <code>@notRedraw()</code> and model decorators
            in <code>ts-serializable</code> 6 work in either mode without relying on constructor metadata.
        </p>

        <h2>Modern: explicit resolution</h2>
        <p>
            Use standard decorators with TypeScript 5+ or no decorators at all. Leave
            {" "}<code>experimentalDecorators</code> and <code>emitDecoratorMetadata</code> off.
            Standard decorators do not emit <code>design:paramtypes</code>. Install <code>first-di</code>
            directly for explicit resolution without <code>reflect-metadata</code>.
        </p>
        <pre><code>{"npm install reca first-di@^4.1.0"}</code></pre>
        <pre><code>{`import { resolve } from "first-di";
import { AutoStore, useStore } from "reca";

class UserService {
    public name(id: number): string {
        return "User " + id;
    }
}

class UserStore extends AutoStore {
    public readonly users = resolve(UserService);
}

export const UserProfile = ({ id }: { id: number }) => {
    const store = useStore(UserStore);
    return <div>{store.users.name(id)}</div>;
};`}</code></pre>
        <p>
            Without metadata, constructors receive no arguments. Resolve nested dependencies explicitly too.
            Use component props for rendering and lifecycle arguments for client work. Direct calls to
            {" "}<code>resolve</code> use the first-di container, not a custom ReCA resolver.
        </p>

        <h2>Legacy / Enterprise: automatic constructor injection</h2>
        <pre><code>{"npm install reca reflect-metadata"}</code></pre>
        <p>
            Choose this mode for constructor injection. Enable both options below and use a compiler
            that emits parameter metadata. Import the polyfill before decorated modules in each entry point.
            Import injected classes as runtime values, not with <code>import type</code>.
        </p>
        <pre><code>{`{
    "compilerOptions": {
        "experimentalDecorators": true,
        "emitDecoratorMetadata": true
    }
}`}</code></pre>
        <p>
            When <code>useStore(MyStore)</code> creates a store instance, ReCA reads the
            constructor parameter types via <code>reflect-metadata</code> and resolves each
            one through the DI container:
        </p>

        <pre><code>{`import "reflect-metadata";
import { AutoStore, reflection, useStore } from "reca";

interface IUser { name: string; }

// 1. Repository — data access
export class UserRepository {
    public async getById(id: number): Promise<IUser> {
        const res = await fetch(\`/api/users/\${id}\`);
        return res.json();
    }
}

// 2. Service — depends on Repository
@reflection
export class UserService {
    constructor(private readonly userRepo: UserRepository) {}

    public async getUser(id: number): Promise<IUser> {
        return this.userRepo.getById(id);
    }
}

// 3. Store — depends on Service
@reflection
export class UserStore extends AutoStore {
    public user: IUser | null = null;

    constructor(private readonly userService: UserService) {
        super();
    }

    public activate(): void {
        void this.loadUser().catch(console.error);
    }

    private async loadUser(): Promise<void> {
        this.user = await this.userService.getUser(1);
    }
}

// 4. Component — just uses the store
const UserProfile = () => {
    const store = useStore(UserStore);
    // DI resolves: UserStore → UserService → UserRepository
    return <div>{store.user?.name}</div>;
};`}</code></pre>

        <Alert severity="info" sx={{ my: 2 }}>
            Apply <code>@reflection</code> to each class that needs constructor injection.
            The following examples use this mode.
        </Alert>

        <h2>Resolution Rules</h2>
        <p>ReCA resolves constructor parameters using these rules:</p>
        <ol>
            <li>If the parameter type is a <strong>class</strong> — resolve it from the DI container (singleton)</li>
            <li>
                If the parameter type is <code>Object</code> (i.e., a TypeScript interface) — inject <strong>props</strong> from
                the component
            </li>
            <li>Without constructor metadata, no arguments are injected.</li>
        </ol>

        <pre><code>{`interface IProductProps {
    readonly productId: number;
}

@reflection
export class ProductStore extends AutoStore<IProductProps> {

    constructor(
        private readonly productService: ProductService, // ← resolved by DI
        private readonly props: IProductProps,            // ← injected from component
    ) {
        super();
    }
}`}</code></pre>

        <h2>Singletons by Default</h2>
        <p>
            All services and repositories resolved by the DI container are <strong>singletons</strong>.
            The same instance is shared across all stores that depend on it. This is ideal
            for stateless services and repositories.
        </p>

        <pre><code>{`// Both stores get the SAME AuthService instance
@reflection
class LoginStore extends AutoStore {
    constructor(private readonly auth: AuthService) { super(); }
}

@reflection
class ProfileStore extends AutoStore {
    constructor(private readonly auth: AuthService) { super(); }
}`}</code></pre>

        <h2>Deep Dependency Trees</h2>
        <p>
            The DI container resolves the entire dependency tree recursively:
        </p>

        <pre><code>{`class ApiConfig { /* base URL, headers */ }

@reflection
class HttpClient {
    constructor(private readonly config: ApiConfig) {}
}

@reflection
class UserRepository {
    constructor(private readonly http: HttpClient) {}
}

@reflection
class UserService {
    constructor(private readonly userRepo: UserRepository) {}
}

@reflection
class UserStore extends AutoStore {
    constructor(private readonly userService: UserService) {
        super();
    }
}

// useStore(UserStore) resolves:
// UserStore → UserService → UserRepository → HttpClient → ApiConfig`}</code></pre>

        <h2>Custom Resolver</h2>
        <p>
            You can replace the default DI resolver with your own via <code>config.di.resolver</code>.
            This is useful for integrating with third-party DI containers like InversifyJS or TSyringe:
        </p>

        <pre><code>{`import { config } from "reca";
import { container } from "tsyringe";

// Replace ReCA's resolver with TSyringe
config.di.resolver = (constructor) => container.resolve(constructor);`}</code></pre>

        <h2>Abstract Class Tokens</h2>
        <p>
            TypeScript interfaces are erased at runtime. To program against abstractions,
            use abstract classes as injection tokens:
        </p>

        <pre><code>{`// Define the contract as an abstract class
export abstract class IAuthService {
    abstract login(user: string, pass: string): Promise<boolean>;
    abstract logout(): void;
}

// Implement it
export class AuthService extends IAuthService {
    public async login(user: string, pass: string): Promise<boolean> {
        // real implementation
    }
    public logout(): void { /* ... */ }
}

// Register the mapping (with first-di)
import { AutoStore, reflection } from "reca";
import { override } from "first-di";

override(IAuthService, AuthService);

// Now any store depending on IAuthService gets AuthService
@reflection
class LoginStore extends AutoStore {
    constructor(private readonly auth: IAuthService) {
        super();
    }
}`}</code></pre>

    </DocContent>
);

export const DependencyInjectionScreen = (): JSX.Element => content;
