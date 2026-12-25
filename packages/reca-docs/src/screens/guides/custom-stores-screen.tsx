"use client";

import * as examples from "./custom-stores-examples.js";
import { Alert } from "@mui/material";
import { DocContent } from "../../components/doc-content/doc-content.js";
import type { JSX } from "react";

const content = (
    <DocContent>
        <h1>Custom Stores</h1>
        <p>
            ReCA&apos;s store system is built on a simple contract: the framework calls
            <code>setRedrawFunction</code> once and your store calls <code>redraw()</code>
            whenever the view needs to update. Everything else is up to you — which means
            you can build stores on top of <strong>any reactive primitive</strong>:{" "}
            observables, signals, streams, or your own custom logic.
        </p>

        <Alert severity="info" sx={{ my: 2 }}>
            To create a custom store, extend the base <code>Store</code> class and call{" "}
            <code>this.redraw()</code> from whatever mechanism you choose to track changes.
        </Alert>

        <h2>The Contract</h2>
        <pre><code>{examples.contract}</code></pre>

        <h2>Example 1 — Observable Store (MobX-style)</h2>
        <p>
            Wrap each property in a tiny observable box. Any assignment to an observable
            property automatically schedules a re-render:
        </p>
        <pre><code>{examples.observableStore}</code></pre>
        <pre><code>{examples.settings}</code></pre>

        <h2>Example 2 — RxJS Store</h2>
        <p>
            Subscribe to any <code>Observable</code> stream in <code>activate()</code>
            and let incoming values drive re-renders:
        </p>
        <pre><code>{examples.rxStore}</code></pre>
        <pre><code>{examples.stockTicker}</code></pre>

        <h2>Example 3 — Event Source Store (SSE)</h2>
        <p>
            Build a store that consumes a Server-Sent Events stream and appends
            incoming notifications to a list:
        </p>
        <pre><code>{examples.notifications}</code></pre>

        <h2>Example 4 — LocalStorage-Synced Store</h2>
        <p>
            Persist state to <code>localStorage</code> and restore it on mount.
            Any write is automatically saved and reflected in the UI:
        </p>
        <pre><code>{examples.persistentStore}</code></pre>
        <pre><code>{examples.userPreferences}</code></pre>

        <h2>Summary</h2>
        <ul>
            <li>Extend <code>Store</code> (not <code>AutoStore</code>) as the base for custom stores</li>
            <li>The only rule: call <code>this.redraw()</code> when state has changed</li>
            <li>Subscribe to any external source in <code>activate()</code>; clean up in <code>dispose()</code></li>
            <li>
                Wrap the pattern into a reusable base class (<code>RxStore</code>, <code>PersistentStore</code>, etc.) and share
                it across your project
            </li>
            <li>The component always uses the same <code>useStore()</code> hook — it never knows what kind of store it is</li>
        </ul>
    </DocContent>
);

export const CustomStoresScreen = (): JSX.Element => content;
