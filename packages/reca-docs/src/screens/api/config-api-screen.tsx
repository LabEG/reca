"use client";

import { DocContent } from "../../components/doc-content/doc-content.js";
import type { JSX } from "react";

const content = (
    <DocContent>
        <h1>Configuration API</h1>
        <p>
            ReCA exposes a <code>config</code> object that controls DI resolution
            and environment detection. Import it from <code>reca</code> and modify
            before your application starts.
        </p>

        <h2>config</h2>
        <pre><code>{`import { config } from "reca";

// Shape:
interface IConfig {
    di: IDiConfig;
    readonly isBrowser: boolean;
}

interface IDiConfig {
    resolver: <T extends object>(constructor: new (...args: any[]) => T, options?: any) => T;
}`}</code></pre>

        <h2>config.isBrowser</h2>
        <p>
            A read-only flag used by <code>redraw()</code> to select animation frame scheduling.
            ReCA sets it to false when it detects a Node.js version in <code>process.versions.node</code>.
        </p>
        <p>
            <code>useStore</code> independently checks <code>typeof window !== &quot;undefined&quot;</code>
            to choose its client or server implementation.
        </p>

        <pre><code>{`import { config } from "reca";

// Inspect the scheduling mode
const usesAnimationFrames = config.isBrowser;`}</code></pre>

        <h2>config.di.resolver</h2>
        <p>
            The function used to resolve constructor dependencies. By default, ReCA
            uses <code>first-di</code>&apos;s resolver. Override it to integrate with
            other DI containers.
        </p>

        <h3>Default Behavior</h3>
        <pre><code>{`// Default: first-di resolves classes as singletons
import { config } from "reca";

// config.di.resolver is already set to first-di's resolve()`}</code></pre>

        <h3>Custom Resolver: TSyringe</h3>
        <pre><code>{`import { config } from "reca";
import { container } from "tsyringe";

config.di.resolver = (constructor) => container.resolve(constructor);`}</code></pre>

        <h3>Custom Resolver: InversifyJS</h3>
        <pre><code>{`import { config } from "reca";
import { myContainer } from "./inversify.config";

config.di.resolver = (constructor) => myContainer.get(constructor);`}</code></pre>

        <h3>Custom Resolver: Manual Factory</h3>
        <pre><code>{`import { config } from "reca";

const instances = new Map<Function, object>();

config.di.resolver = <T extends object,>(constructor: new () => T): T => {
    if (!instances.has(constructor)) {
        instances.set(constructor, new constructor());
    }
    return instances.get(constructor) as T;
};`}</code></pre>

        <h2>reflection</h2>
        <p>
            ReCA re-exports the <code>@reflection</code> class decorator from <code>first-di</code>.
            To map an abstract class to an implementation, use <code>override</code> from <code>first-di</code>:
        </p>

        <pre><code>{`import { override } from "first-di";

// When a store depends on IAuthService, resolve AuthService
override(IAuthService, AuthService);`}</code></pre>

        <h2>Configuration Timing</h2>
        <p>
            Set configuration <strong>before</strong> any component renders — typically
            in your application entry point:
        </p>
        <pre><code>{`// app/providers.tsx or index.tsx
import "reflect-metadata";
import { config } from "reca";
import { override } from "first-di";

// Configure DI
override(IAuthService, AuthService);
override(IApiService, ApiService);

// Optional: custom resolver
// config.di.resolver = (ctor) => myContainer.resolve(ctor);

export const Providers = ({ children }) => {
    return <>{children}</>;
};`}</code></pre>
    </DocContent>
);

export const ConfigApiScreen = (): JSX.Element => content;
