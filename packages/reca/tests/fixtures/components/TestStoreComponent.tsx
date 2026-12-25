import { type ILiveCycleStoreProps, LiveCycleStore } from "../stores/LiveCycleStore.js";
import type { JSX } from "react";
import { useStore } from "../../../src/index.js";

export const TestStoreComponent = (props: ILiveCycleStoreProps): JSX.Element => {
    const store = useStore(LiveCycleStore, props);

    return (
        <div>
            {store.state}
        </div>
    );
};
