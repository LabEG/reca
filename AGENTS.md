# ReCA contributor guide for agents

ReCA is a React state manager built around component-local stores. Keep rendering in React components,
business logic in stores, and data access in services. Keep React-specific behavior in the hooks, not in the store classes.

## Repository map

- `packages/reca/src/index.ts` defines the public API. Use its exports in consumer examples, not internal paths.
- `packages/reca/src/stores/` contains `Store` and `AutoStore`. `src/hooks/UseClientStore.ts` connects them to React.
- `packages/reca/src/hooks/UseServerStore.ts` contains the shared `createStore` factory. Preserve constructor injection
  through `first-di` and `design:paramtypes`. Server-side creation does not run React lifecycle methods.
- `packages/reca/tests/` contains `node:test` specs, Chai assertions and React Testing Library fixtures.
- `packages/reca-docs/` is the Next.js documentation site. Read its [local instructions](packages/reca-docs/AGENTS.md)
  and the relevant installed Next.js guide before editing it.
- [PLAN.md](PLAN.md) tracks work, not the current API. For a numbered task, check its scope and mark only verified items done.

## Isomorphic components

**Isomorphism is a core ReCA requirement: the same component implementation must run in the browser and during
server-side rendering (SSR).** Use the same store class and `useStore` call in both environments. Keep environment
selection inside ReCA hooks, not in component code. Do not require separate client and server versions of a component.
Given the same props and initial data, the first client render must match the server markup for hydration.

In the browser, React connects the store to the component lifecycle and handles redraws. During SSR, `useStore` creates
the store without running lifecycle methods or scheduling UI updates. Keep constructors and render logic independent
of browser APIs. The initial render must not depend on `activate()` having run.

## Synchronous lifecycle

**Keep `activate`, `update`, `propsUpdate`, `afterUpdate` and `dispose` synchronous and returning `void`.**
Do not make these methods `async`, wrap them in `AutoStore.injectMethods()`, or wait for their return values in React hooks.
Returning a Promise from a lifecycle method does not schedule a render. This is a project contract even when TypeScript
accepts a Promise-returning implementation in a `void` context.

Start asynchronous work in a separate business method. `void` discards the Promise; it does not handle rejection.
Handle errors in the business method and release subscriptions or cancel outstanding work in `dispose()` when needed.

```typescript
import { AutoStore } from "reca";

interface LoadingProps {
    request: Promise<string>;
}

class LoadingStore extends AutoStore<LoadingProps> {
    public message = "Loading";

    public override activate (props: LoadingProps): void {
        void this.load(props.request);
    }

    private async load (request: Promise<string>): Promise<void> {
        try {
            this.message = await request;
        } catch {
            this.message = "Failed";
        }
    }
}
```

In this example, `AutoStore` wraps `load`, not `activate`. The wrapper requests a redraw when the Promise settles.
With a manual `Store`, call `this.redraw()` explicitly after updating state. See the [loading tests](packages/reca/tests/async-activate.spec.tsx).

`update` and `propsUpdate` currently run during render. Do not start requests, subscriptions or other side effects there.
React can repeat renders and replay effect setup and cleanup in StrictMode.

## AutoStore reactivity

Preserve both ways `AutoStore` requests a redraw:

- **Root property assignments:** assigning to an observed top-level property, such as `store.count = 1`, invokes its setter.
  Observation is shallow. Replacing `store.user` differs from mutating `store.user.name`.
- **Method calls:** calling a wrapped method requests a redraw even without a root assignment. This covers operations
  such as `this.items.push(item)` inside `addItem()`. If the method returns a Promise, the wrapper requests another
  redraw when it settles.

Method wrappers are synchronous. For now, `AutoStore` schedules a single `queueMicrotask` to install setters after
subclass initialization. This applies to `new`, `createStore` and `useStore`, independently of `setRedrawFunction`.
Earlier writes are retained but do not notify. Fields added after the scan are not observed. Do not rely on the scan
running before `activate()` or SSR. In tests, `await Promise.resolve()` after construction before testing a setter.
See [property tests](packages/reca/tests/auto-store-properties.spec.tsx).

- Ordinary wrapped methods retain the store as `this` when passed as callbacks. Preserve results, thrown errors and rejections.
- `@notAuto()` excludes a field or method from observation. `@notRedraw()` keeps binding and suppresses only the
  method wrapper's redraws, not notifications from setters used inside the method.
- Setters compare values with `Object.is`. Skip accessors, non-configurable or non-writable fields and functions.
  An arrow handler can trigger a setter even though the handler itself is not wrapped.
- For UI changes, assert the rendered result without forcing a rerender from the test.

## Development and verification

Run npm commands from the repository root. Use `npm ci` for a clean install with the shared `package-lock.json`.
On Windows, use `npm.cmd` if PowerShell blocks `npm.ps1`.

| Command | Scope |
| --- | --- |
| `npm run check` | CI sequence: lint both workspaces, type-check library and tests, run tests, build the library |
| `npm run lint` | Check both workspaces without editing files |
| `npm run lint:fix` | Apply ESLint fixes across both workspaces; review the diff |
| `npm test` | Run all library `*.spec.ts` and `*.spec.tsx` files |
| `npm run coverage -w packages/reca` | Generate `packages/reca/coverage/lcov.info` |
| `npm run build -w packages/reca-docs` | Build the documentation site separately; not part of `npm run check` |

For one spec, run `node --import ./register-typescript.js --test tests/async-activate.spec.tsx` **from `packages/reca`**.
The loader uses `typescript/sync`, `reflect-metadata` and jsdom. A plain `node --test` does not provide this setup.

Use TypeScript ESM with `.js` extensions on relative imports and `import type` for type-only dependencies.
Follow the existing ESLint configuration and [contribution guidelines](CONTRIBUTING.md). Do not weaken rules to pass CI.
Do not edit generated files in `node_modules`, `dist`, `.next`, `out`, `coverage` or `next-env.d.ts`.
Preserve unrelated working-tree and staged changes. Only commit, push or release when explicitly requested.
