/* eslint-disable @typescript-eslint/class-methods-use-this */
/* eslint-disable @typescript-eslint/no-unused-vars */

import { config } from "../config.js";

const noRedraw = (): void => void 0;

export class Store<T extends object = object> {

    /**
     * Property for prevent cycle redraw if call method ot set props in AutoStore
     * in view redraw time
     */
    public isDrawTime: boolean = true;

    protected redrawFunction: () => void = noRedraw;

    #pendingFrame: number | null = null;

    /**
     * Method for override in nested store.
     * Called after mount in the browser or explicitly by useStoreAsync on the server.
     * Guard browser-only operations with typeof window !== "undefined".
     * Start asynchronous work in a separate method. React does not await this hook.
     *
     * @description
     * Encapsulate:
     * useEffect(() => {
     *     stateStore.activate(props);
     *
     *     return () => stateStore.dispose(props);
     * }, []);
     */
    public activate (props: T): void {
        // Override
    }

    /**
     * Render phase after the initial mount. Keep computations pure: React may
     * retry or abandon this render without calling afterUpdate.
     */
    public update (props: T): void {
        // Override
    }

    /**
     * Render phase when props differ by reference from the last commit.
     * Keep side effects in afterUpdate, not here.
     */
    public propsUpdate (props: T): void {
        // Override
    }

    /**
     * Run side effects after a client update commits, not during render.
     */
    public afterUpdate (props: T): void {
        // Override
    }

    /**
     * Release client resources using the same props passed to activate, even
     * after props change. StrictMode may activate the same instance again.
     */
    public dispose (props: T): void {
        // Override
    }

    /** Omit the callback to disconnect the view and cancel its pending update. */
    public setRedrawFunction (updateFunction: () => void = noRedraw): void {
        this.cancelPendingFrame();
        this.redrawFunction = updateFunction;
    }

    /**
     * Update view on next requestAnimationFrame
     */
    public redraw (): void {
        if (this.isDrawTime || this.#pendingFrame !== null || this.redrawFunction === noRedraw) {
            return;
        }

        if (config.isBrowser) {
            this.#pendingFrame = requestAnimationFrame(() => {
                this.#pendingFrame = null;
                this.redrawFunction();
            });
        } else {
            // SSR don't use redraw, its for unit tests
            this.redrawFunction();
        }
    }

    /**
     * Update view component immediately
     */
    public forceRedraw (): void {
        this.cancelPendingFrame();
        this.redrawFunction();
    }

    private cancelPendingFrame (): void {
        if (this.#pendingFrame !== null) {
            cancelAnimationFrame(this.#pendingFrame);
            this.#pendingFrame = null;
        }
    }

}
