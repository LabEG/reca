import { type ILiveCycleStoreProps, LiveCycleAutoStore } from "../stores/LiveCycleAutoStore.js";
import type { JSX } from "react";
import { useStore } from "../../../src/index.js";

export const TestAutoStoreComponent = (props: ILiveCycleStoreProps): JSX.Element => {
    const store = useStore(LiveCycleAutoStore, props);

    return (
        <div>
            {store.state}
        </div>
    );
};
