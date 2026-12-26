"use client";

import { Alert } from "@mui/material";
import { DocContent } from "../../components/doc-content/doc-content.js";
import type { JSX } from "react";

const content = (
    <DocContent>
        <h1>Installation</h1>
        <p>
            ReCA stores and their <code>@notAuto()</code> and <code>@notRedraw()</code> decorators
            work without importing <code>reflect-metadata</code>.
        </p>

        <h2>Package Managers</h2>

        <h3>npm</h3>
        <pre><code>{"npm install reca"}</code></pre>

        <h3>yarn</h3>
        <pre><code>{"yarn add reca"}</code></pre>

        <h3>pnpm</h3>
        <pre><code>{"pnpm add reca"}</code></pre>

        <h2>Modern: explicit resolution</h2>
        <p>
            No compiler flags or polyfill are needed. To call <code>resolve(Service)</code> explicitly,
            install <code>first-di</code> directly. Compare both modes in the{" "}
            <a href="/guides/dependency-injection">dependency injection guide</a>.
        </p>
        <pre><code>{"npm install first-di@^4.1.0"}</code></pre>

        <h2>Legacy / Enterprise: automatic constructor injection</h2>
        <pre><code>{"npm install reflect-metadata"}</code></pre>
        <p>
            For automatic constructor injection with <code>first-di</code>, install
            and import <code>reflect-metadata</code> at the entry point of your
            application (e.g., <code>index.tsx</code> or <code>main.tsx</code>):
        </p>

        <pre><code>{`import "reflect-metadata";
import React from "react";
import ReactDOM from "react-dom/client";
import { App } from "./App";

ReactDOM.createRoot(
    document.getElementById("root")!
).render(<App />);`}</code></pre>

        <Alert severity="warning" sx={{ mb: 3 }}>
            Load <code>reflect-metadata</code> before importing classes decorated with <code>@reflection</code>.
        </Alert>

        <h2>TypeScript Configuration</h2>
        <p>
            Only automatic constructor injection requires these legacy TypeScript options.
            Standard decorators do not emit <code>design:paramtypes</code>.
        </p>

        <pre><code>{`{
    "compilerOptions": {
        "experimentalDecorators": true,
        "emitDecoratorMetadata": true
    }
}`}</code></pre>

        <h2>Requirements</h2>
        <ul>
            <li><strong>React</strong> — version 16.8 or higher (the <code>createRoot</code> example requires React 18+)</li>
            <li><strong>TypeScript</strong> — version 5 or higher (recommended)</li>
            <li><strong>reflect-metadata</strong> is required only for automatic constructor injection.</li>
        </ul>

        <h2>Next.js Setup for Constructor Injection</h2>

        <h3>App Router</h3>
        <p>
            A server layout does not initialize the browser bundle. Import the polyfill before decorated
            modules in each client entry and in any server entry that uses constructor injection:
        </p>
        <pre><code>{`// app/products/page.tsx
"use client";

import "reflect-metadata";
import { ProductListScreen } from "./ProductListScreen";

export default function ProductsPage() {
    return <ProductListScreen />;
}`}</code></pre>

        <h3>Pages Router</h3>
        <p>
            Import <code>reflect-metadata</code> in your custom <code>_app.tsx</code>:
        </p>
        <pre><code>{`// pages/_app.tsx
import "reflect-metadata";
import type { AppProps } from "next/app";

export default function App({ Component, pageProps }: AppProps) {
    return <Component {...pageProps} />;
}`}</code></pre>
    </DocContent>
);

export const InstallationScreen = (): JSX.Element => content;
