"use client";

import * as examples from "./why-reca-examples.js";
import { Alert } from "@mui/material";
import { DocContent } from "../../components/doc-content/doc-content.js";
import Image from "next/image";
import type { JSX } from "react";

const content = (
    <DocContent>
        <h1>Why ReCA?</h1>
        <p>
            Modern frontend applications tend to grow in complexity. As features pile up,
            component files balloon with a mix of markup, styles, state management, API calls,
            validation, and business logic — all interleaved into a single file. The result
            is commonly known as <strong>spaghetti code</strong>.
        </p>

        <Image
            width={900}
            height={400}
            src={`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/images/why-reca.svg`}
            alt="Spaghetti code transformed into clean layered architecture by ReCA"
            style={{ width: "100%", height: "auto", maxWidth: 800, display: "block", margin: "24px auto" }}
        />

        <p>
            ReCA transforms this tangled mess into a clear, predictable chain where each layer
            has a single responsibility. Your component renders UI. The store manages state.
            The service holds business rules. The repository talks to the server. Nothing is
            mixed — everything has its place.
        </p>

        <h2>When You Don&apos;t Need a State Manager</h2>
        <Alert severity="success" sx={{ mb: 3 }}>
            Not every application needs a state manager — and that&apos;s perfectly fine.
        </Alert>
        <p>
            If your project is a <strong>static website</strong>, a <strong>landing page</strong>,
            or an application with minimal interactive logic (a few forms, simple navigation),
            React&apos;s built-in tools — <code>useState</code>, <code>useReducer</code>,
            and <code>useContext</code> — are more than enough. Adding a state manager to a
            simple project only introduces unnecessary complexity.
        </p>
        <ul>
            <li>Marketing and landing pages</li>
            <li>Blogs and documentation sites</li>
            <li>Simple forms with 2–3 fields</li>
            <li>Static dashboards with server-rendered data</li>
        </ul>
        <p>
            In these cases, keep it simple. Use React as-is.
        </p>

        <h2>When You Need Structure</h2>
        <p>
            As soon as your application grows beyond simple CRUD, the situation changes:
        </p>
        <ul>
            <li>Components with <strong>hundreds of lines</strong> mixing markup, state, and API calls</li>
            <li><strong>Business logic</strong> duplicated across multiple components</li>
            <li>Deeply nested <strong>prop drilling</strong> or global state that triggers mass re-renders</li>
            <li>Difficulty writing <strong>unit tests</strong> because UI and logic are inseparable</li>
            <li>Onboarding new developers takes longer because <strong>no clear structure</strong> exists</li>
        </ul>
        <p>
            These are symptoms of unstructured code. And they don&apos;t go away by themselves —
            they compound with every new feature.
        </p>

        <Alert severity="warning" sx={{ mb: 3 }}>
            If a single component file contains <code>useState</code>, <code>useEffect</code>,
            <code>fetch()</code>, validation logic, and event handlers — it&apos;s doing too much.
            This is the point where a structured state manager pays for itself.
        </Alert>

        <h2>What ReCA Gives You</h2>
        <p>
            ReCA doesn&apos;t just manage state — it gives your codebase a <strong>clear
                architecture</strong>:
        </p>

        <table>
            <thead>
                <tr>
                    <th>Without ReCA</th>
                    <th>With ReCA</th>
                </tr>
            </thead>
            <tbody>
                <tr>
                    <td>Logic, state, and UI in one file</td>
                    <td>Each concern in its own layer</td>
                </tr>
                <tr>
                    <td>API calls inside components</td>
                    <td>Repository layer handles all data access</td>
                </tr>
                <tr>
                    <td>Business rules scattered everywhere</td>
                    <td>Service layer — single source of truth</td>
                </tr>
                <tr>
                    <td>Difficult to test</td>
                    <td>Each layer is independently testable</td>
                </tr>
                <tr>
                    <td>No conventions for new developers</td>
                    <td>Clean Architecture conventions baked in</td>
                </tr>
            </tbody>
        </table>

        <h2>A Practical Example</h2>
        <p>
            Imagine a user profile page: load data, display it, allow inline editing,
            validate input, save changes, show a success message. A typical React component
            handling all of that ends up like this:
        </p>

        <pre><code>{examples.singleComponent}</code></pre>

        <p>
            Six <code>useState</code> calls, business logic, validation, HTTP requests, and
            rendering all woven together. You cannot test validation without rendering the
            component. You cannot swap the HTTP client without touching the component.
            Every new requirement adds another hook and more interleaving.
        </p>

        <p>Now the same feature with ReCA — each layer does exactly one thing:</p>

        <pre><code>{examples.layeredComponent}</code></pre>

        <p>
            Identical features, identical JSX — but now each file has a single job.
            The component knows nothing about HTTP or validation. The service knows nothing
            about React. The repository knows nothing about business rules.
            Every layer can be tested in complete isolation.
        </p>
        <ul>
            <li><strong>Validation rules</strong> — test <code>userService.validate()</code> with plain objects, no React needed</li>
            <li><strong>Business logic</strong> — mock <code>UserRepository</code>, test <code>UserService</code> without a server</li>
            <li><strong>UI state transitions</strong> — test the store by calling methods and asserting properties</li>
            <li><strong>Component</strong> — only needs a fake store; never touches HTTP or timers</li>
        </ul>

        <h2>The Bottom Line</h2>
        <blockquote>
            <p>
                Simple projects don&apos;t need a state manager. Complex projects <em>need structure</em>.
                ReCA gives you that structure — without the boilerplate.
            </p>
        </blockquote>
    </DocContent>
);

export const WhyRecaScreen = (): JSX.Element => content;
