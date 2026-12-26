export const contract = `import { Store } from "reca";

export class MyCustomStore extends Store {
    // 1. Hold your state however you like
    // 2. Call this.redraw() when the view should update
    // 3. Subscribe in activate(), clean up in dispose()
}`;

export const observableStore = `// lib/observable-store.ts
import { Store } from "reca";

type Box<T> = { value: T };

export class ObservableStore extends Store {
    protected observable<T>(initial: T): T {
        const box: Box<T> = { value: initial };
        const key = Symbol();

        Object.defineProperty(this, key, {
            get: () => box.value,
            set: (v: T) => {
                box.value = v;
                this.redraw();
            },
        });

        // Return a proxy descriptor — use via defineObservable() below
        return initial;
    }

    protected defineObservable<T>(
        propertyName: string,
        initial: T,
    ): void {
        let value = initial;
        Object.defineProperty(this, propertyName, {
            get: () => value,
            set: (v: T) => {
                value = v;
                this.redraw();
            },
            enumerable: true,
            configurable: true,
        });
    }
}`;

export const settings = `// stores/settings.store.ts
import { ObservableStore } from "../lib/observable-store";

export class SettingsStore extends ObservableStore {
    theme: "light" | "dark" = "light";
    language: string = "en";

    constructor() {
        super();
        this.defineObservable("theme",    "light");
        this.defineObservable("language", "en");
    }

    toggleTheme() {
        this.theme = this.theme === "light" ? "dark" : "light";
    }
}

// Usage in component — identical to any other store
export const SettingsPanel = () => {
    const store = useStore(SettingsStore);

    return (
        <div>
            <button onClick={() => store.toggleTheme()}>
                Switch to {store.theme === "light" ? "dark" : "light"} mode
            </button>
            <select
                value={store.language}
                onChange={(e) => { store.language = e.target.value; }}
            >
                <option value="en">English</option>
                <option value="ru">Русский</option>
            </select>
        </div>
    );
};`;

export const rxStore = `// lib/rx-store.ts
import { Store } from "reca";
import { Observable, Subscription } from "rxjs";

export class RxStore extends Store {
    private subscriptions: Subscription[] = [];

    protected subscribe<T>(
        stream$: Observable<T>,
        handler: (value: T) => void,
    ): void {
        const sub = stream$.subscribe((value) => {
            handler(value);
            this.redraw();
        });
        this.subscriptions.push(sub);
    }

    dispose() {
        for (const sub of this.subscriptions) {
            sub.unsubscribe();
        }
        this.subscriptions = [];
    }
}`;

export const stockTicker = `// stores/stock-ticker.store.ts
import { reflection } from "reca";
import { RxStore } from "../lib/rx-store";
import { interval } from "rxjs";
import { switchMap } from "rxjs/operators";
import { StockService } from "../services/stock.service";

@reflection
export class StockTickerStore extends RxStore {
    price  = 0;
    symbol = "AAPL";

    constructor(private readonly stockService: StockService) {
        super();
    }

    activate() {
        // Poll the API every 5 seconds
        this.subscribe(
            interval(5000).pipe(
                switchMap(() => this.stockService.getPrice(this.symbol)),
            ),
            (price) => {
                this.price = price;
            },
        );
    }
}

// Component
export const StockWidget = () => {
    const store = useStore(StockTickerStore);

    return <div>{store.symbol}: \${store.price.toFixed(2)}</div>;
};`;

export const notifications = `// stores/notifications.store.ts
import { Store } from "reca";

export class NotificationsStore extends Store {
    items: { id: number; text: string }[] = [];
    isConnected = false;

    private es!: EventSource;

    activate() {
        this.es = new EventSource("/api/notifications");

        this.es.onopen = () => {
            this.isConnected = true;
            this.redraw();
        };

        this.es.onmessage = (event) => {
            const data = JSON.parse(event.data) as { id: number; text: string };
            this.items = [...this.items, data];
            this.redraw();
        };

        this.es.onerror = () => {
            this.isConnected = false;
            this.redraw();
        };
    }

    dispose() {
        this.es.close();
    }
}

// Component
export const NotificationBell = () => {
    const store = useStore(NotificationsStore);

    return (
        <div>
            <span>{store.isConnected ? "🟢" : "🔴"}</span>
            <span>{store.items.length} notifications</span>
        </div>
    );
};`;

export const persistentStore = `// lib/persistent-store.ts
import { Store } from "reca";

export class PersistentStore<TState extends object> extends Store {
    private readonly storageKey: string;

    constructor(key: string, initial: TState) {
        super();
        this.storageKey = key;

        const saved = localStorage.getItem(key);
        const state: TState = saved ? (JSON.parse(saved) as TState) : initial;

        for (const [prop, value] of Object.entries(state)) {
            let current = value;
            Object.defineProperty(this, prop, {
                get: () => current,
                set: (v: unknown) => {
                    current = v;
                    this.persist();
                    this.redraw();
                },
                enumerable: true,
                configurable: true,
            });
        }
    }

    private persist() {
        const snapshot = Object.fromEntries(
            Object.entries(this).filter(([k]) => k !== "storageKey"),
        );
        localStorage.setItem(this.storageKey, JSON.stringify(snapshot));
    }
}`;

export const userPreferences = `// stores/user-preferences.store.ts
import { PersistentStore } from "../lib/persistent-store";

interface IPreferences {
    sidebarOpen: boolean;
    pageSize:    number;
    theme:       "light" | "dark";
}

export class UserPreferencesStore extends PersistentStore<IPreferences> {
    sidebarOpen = true;
    pageSize    = 20;
    theme: "light" | "dark" = "light";

    constructor() {
        super("user-preferences", {
            sidebarOpen: true,
            pageSize:    20,
            theme:       "light",
        });
    }
}

// Component — reads and writes survive page reload
export const Sidebar = () => {
    const store = useStore(UserPreferencesStore);

    return (
        <aside style={{ display: store.sidebarOpen ? "block" : "none" }}>
            <button onClick={() => { store.sidebarOpen = false; }}>
                Close
            </button>
        </aside>
    );
};`;
