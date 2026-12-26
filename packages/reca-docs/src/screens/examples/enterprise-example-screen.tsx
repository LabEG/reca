"use client";

import { DocContent } from "../../components/doc-content/doc-content.js";
import type { JSX } from "react";
import { dataAccess } from "./enterprise-data-access.js";
import { models } from "./enterprise-models.js";
import { servicesAndScreens } from "./enterprise-services-and-screens.js";

const content = (
    <DocContent>
        <h1>Enterprise Application Example</h1>
        <p>
            This guide walks through a real-world enterprise-grade application built with
            ReCA and Next.js. The project is an <strong>Online Store Admin Panel</strong> —
            a back-office system for managing products, orders, customers, and warehouses.
        </p>
        <p>
            The architecture follows a strict layered approach: Next.js handles only routing,
            while the entire application code lives in <code>src/</code> and can be migrated
            to any other framework.
        </p>

        <h2>Tech Stack</h2>
        <p>
            This example uses <strong>Legacy / Enterprise</strong> constructor injection. Enable{" "}
            <code>experimentalDecorators</code> and <code>emitDecoratorMetadata</code> and load the
            polyfill before decorated modules in each entry point.
        </p>
        <pre><code>{"npm install reca reflect-metadata @labeg/tfetch@1 ts-serializable@6 class-validator styled-components"}</code></pre>
        <ul>
            <li><strong>ReCA</strong> — state management and dependency injection</li>
            <li><strong>Next.js App Router</strong> — React framework; the <code>app/</code> folder is used only for routing</li>
            <li><strong>ts-serializable</strong> — type-safe JSON serialization and deserialization</li>
            <li><strong>class-validator</strong> — declarative validation for forms and DTOs</li>
            <li><strong>@labeg/tfetch</strong> — typed HTTP client with CRUD helpers</li>
            <li><strong>styled-components</strong> — component-scoped styles</li>
        </ul>

        <h2>Full Project Structure</h2>
        <pre><code>{`store-admin/
├── app/                         ← Next.js routing (nothing else)
│   ├── layout.tsx
│   ├── page.tsx
│   ├── products/
│   │   ├── page.tsx
│   │   └── [id]/
│   │       └── page.tsx
│   ├── orders/
│   │   ├── page.tsx
│   │   └── [id]/
│   │       └── page.tsx
│   ├── customers/
│   │   └── page.tsx
│   └── warehouses/
│       └── page.tsx
├── src/
│   ├── Config.ts
│   ├── components/
│   ├── screens/
│   ├── models/
│   ├── repositories/
│   ├── services/
│   ├── validations/
│   ├── helpers/
│   ├── utils/
│   ├── hooks/
│   ├── localization/
│   ├── styles/
│   └── icons/
├── tests/
├── public/
└── package.json`}</code></pre>

        <h2>app/ — Routing Layer</h2>
        <p>
            Each route file is a thin shell that imports a screen from <code>src/screens/</code>
            and wraps it in a layout. Zero business logic:
        </p>
        <pre><code>{`// app/products/page.tsx
"use client";

import "reflect-metadata";
import type { JSX } from "react";
import { Shell } from "../../src/components/shell/Shell";
import { Layout } from "../../src/components/layout/Layout";
import { ProductListScreen } from "../../src/screens/product/list/ProductListScreen";

const ProductsPage = (): JSX.Element => (
    <main>
        <Shell>
            <Layout>
                <ProductListScreen />
            </Layout>
        </Shell>
    </main>
);

export default ProductsPage;`}</code></pre>

        <pre><code>{`// app/products/[id]/page.tsx
"use client";

import "reflect-metadata";
import type { JSX } from "react";
import { Shell } from "../../../src/components/shell/Shell";
import { Layout } from "../../../src/components/layout/Layout";
import { ProductCardScreen } from "../../../src/screens/product/card/ProductCardScreen";

const ProductCardPage = (): JSX.Element => (
    <main>
        <Shell>
            <Layout>
                <ProductCardScreen />
            </Layout>
        </Shell>
    </main>
);

export default ProductCardPage;`}</code></pre>

        <h2>Config</h2>
        <p>
            A centralized configuration class that is injected everywhere via DI.
            Keeps all environment-dependent values in one place:
        </p>
        <pre><code>{`// src/Config.ts
export class Config {
    basePath = \`\${process.env.NEXT_BASEPATH ?? ""}/\`;
    serverUrl = typeof window === "undefined"
        ? "https://api.store-admin.example.com"
        : location.origin;
    lang: "en" | "ru" = "en";

    readonly pagesLinks = Object.freeze({
        products:      "products",
        productCard:   "products/card",
        productNew:    "products/new",
        orders:        "orders",
        orderCard:     "orders/card",
        customers:     "customers",
        customerCard:  "customers/card",
        warehouses:    "warehouses",
    });

    readonly uploadLimits = Object.freeze({
        imageSizeMax: 5 * 1024 * 1024,
        csvSizeMax:   10 * 1024 * 1024,
    });
}`}</code></pre>

        {models}

        {dataAccess}

        {servicesAndScreens}

        <h2>Data Flow Diagram</h2>
        <pre><code>{`┌──────────────────────────────────────────────────────────┐
│                     app/ (Next.js)                       │
│  page.tsx → imports Screen from src/                     │
└──────────────────────┬───────────────────────────────────┘
                       │
┌──────────────────────▼───────────────────────────────────┐
│              src/screens/                                 │
│  ProductListScreen.tsx  ←→  ProductListScreen.store.ts   │
│          (view)                    (AutoStore)            │
└──────────────────────┬───────────────────────────────────┘
                       │ DI injects
┌──────────────────────▼───────────────────────────────────┐
│          src/services/app-services/                      │
│              ProductService                               │
│  (I/O orchestration — no business logic)                 │
└────────────┬─────────────────────┬───────────────────────┘
             │                     │
┌────────────▼──────────┐  ┌──────▼────────────────────────┐
│ src/services/          │  │ src/repositories/             │
│ domain-services/       │  │   ProductRepository           │
│   InventoryService     │  │   (CrudHttpRepository)        │
│ (cross-entity rules)   │  │   ↓                           │
└────────────────────────┘  │   @labeg/tfetch → HTTP        │
                            │   ↓                           │
                            │   ts-serializable → fromJSON  │
                            │   → Product instance (with methods) │
                            └───────────────────────────────┘`}</code></pre>

        <h2>How the Libraries Work Together</h2>
        <ol>
            <li>
                <strong>@labeg/tfetch</strong> sends an HTTP request and receives raw JSON
            </li>
            <li>
                <strong>ts-serializable</strong> deserializes the JSON into a typed class
                instance using <code>@jsonProperty</code> decorators — no manual mapping
            </li>
            <li>
                The store receives a real <code>Product</code> instance with business
                methods (<code>canBeOrdered()</code>, <code>applyDiscount()</code>, etc.)
            </li>
            <li>
                When creating or editing, the form model is validated
                with <strong>class-validator</strong> before being sent to the API
            </li>
            <li>
                <strong>ReCA</strong> DI wires all layers together — the store only declares
                constructor parameters, the framework resolves them automatically
            </li>
        </ol>

        <h2>Summary</h2>
        <ul>
            <li><code>app/</code> — Next.js routing only; each page is a thin shell</li>
            <li><code>src/screens/</code> — page components with co-located store, styles, and tests</li>
            <li>
                <code>src/models/</code> — rich domain classes with <code>ts-serializable</code>; business logic lives here, not
                in services
            </li>
            <li><code>src/validations/</code> — <code>class-validator</code> rules; declarative, reusable, testable</li>
            <li><code>src/repositories/</code> — <code>@labeg/tfetch</code> repositories; typed CRUD with automatic serialization</li>
            <li><code>src/services/</code> — four layers: domain (cross-entity rules) → app (I/O orchestration) → infr / view</li>
            <li><code>src/components/</code> — reusable components, each a self-contained folder</li>
            <li><code>Config.ts</code> — centralized configuration injected via DI</li>
        </ul>
    </DocContent>
);

export const EnterpriseExampleScreen = (): JSX.Element => content;
