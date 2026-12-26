"use client";

import { DocContent } from "../../components/doc-content/doc-content.js";
import type { JSX } from "react";

const content = (
    <DocContent>
        <h1>Decorators API</h1>
        <p>
            ReCA provides decorators to fine-tune store behavior. Decorators are applied to
            class properties and methods to control reactivity and method binding.
        </p>

        <h2>@notRedraw()</h2>
        <p>
            Keeps a method bound to its store but skips the wrapper’s redraw requests on call and
            Promise settlement. Observed fields changed inside the method can still trigger updates.
        </p>

        <h3>Import</h3>
        <pre><code>{"import { notRedraw } from \"reca\";"}</code></pre>

        <h3>Usage</h3>
        <pre><code>{`import { AutoStore, notAuto, notRedraw } from "reca";

export class PollingStore extends AutoStore {
    public data: IData[] = [];
    public isLoading: boolean = false;

    @notAuto()
    private intervalId: number | null = null;

    @notAuto()
    private requestCount: number = 0;

    @notRedraw()
    public startPolling(): void {
        this.intervalId = window.setInterval(() => {
            this.requestCount++;  // Does NOT trigger re-render
            this.fetchData();
        }, 5000);
    }

    @notRedraw()
    public stopPolling(): void {
        if (this.intervalId !== null) {
            clearInterval(this.intervalId);
            this.intervalId = null;  // Does NOT trigger re-render
        }
    }

    private async fetchData(): Promise<void> {
        this.isLoading = true;  // Triggers re-render
        const response = await fetch("/api/data");
        this.data = await response.json();  // Triggers re-render
        this.isLoading = false;  // Triggers re-render
    }
}`}</code></pre>

        <h3>When to Use</h3>
        <ul>
            <li>Methods that start and stop timers</li>
            <li>Methods that update only internal counters or flags excluded with <code>@notAuto()</code></li>
            <li>Read-only methods that need automatic binding</li>
            <li>Methods that manage event listeners without changing the UI</li>
        </ul>

        <h2>@notAuto()</h2>
        <p>
            Excludes a field from observation. On a method, it skips the wrapper entirely,
            including automatic binding. Unlike <code>@notRedraw()</code>, it does not bind
            <code> this</code> when you pass the method as a callback.
        </p>

        <h3>Import</h3>
        <pre><code>{"import { notAuto } from \"reca\";"}</code></pre>

        <h3>Usage</h3>
        <pre><code>{`import { AutoStore, notAuto } from "reca";

export class StreamStore extends AutoStore {
    public messages: IMessage[] = [];

    @notAuto()
    private socket: WebSocket | null = null;

    public connect(url: string): void {
        this.socket = new WebSocket(url);
        this.socket.onmessage = (event) => {
            this.messages = [...this.messages, JSON.parse(event.data)];
        };
    }

    public disconnect(): void {
        this.socket?.close();
        this.socket = null;
    }

    public send(message: string): void {
        this.socket?.send(message);
    }
}`}</code></pre>

        <h3>When to Use</h3>
        <ul>
            <li>Internal references to WebSocket connections or DOM elements</li>
            <li>Third-party instances whose replacement should not update the UI</li>
            <li>Methods that should retain their original binding behavior</li>
        </ul>

        <h2>Comparison</h2>
        <table>
            <thead>
                <tr>
                    <th>Feature</th>
                    <th>@notRedraw()</th>
                    <th>@notAuto()</th>
                </tr>
            </thead>
            <tbody>
                <tr>
                    <td>Method is automatically bound</td>
                    <td>Yes</td>
                    <td>No</td>
                </tr>
                <tr>
                    <td>Method wrapper requests a redraw</td>
                    <td>No</td>
                    <td>No</td>
                </tr>
                <tr>
                    <td>Use case</td>
                    <td>Read-only callbacks, timer controls</td>
                    <td>Complex objects, external instances</td>
                </tr>
                <tr>
                    <td>Works with Store</td>
                    <td>N/A (Store is manual)</td>
                    <td>N/A (Store is manual)</td>
                </tr>
            </tbody>
        </table>

        <h2>TypeScript Configuration</h2>
        <p>
            Both decorators support standard TypeScript 5+ decorators and legacy mode
            (<code>experimentalDecorators: true</code>). Neither requires <code>reflect-metadata</code>
            or <code>emitDecoratorMetadata</code>.
        </p>
    </DocContent>
);

export const DecoratorsApiScreen = (): JSX.Element => content;
