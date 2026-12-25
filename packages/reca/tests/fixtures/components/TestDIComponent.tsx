import { DIStore } from "../stores/DIStore.js";
import type { JSX } from "react";
import { useStore } from "../../../src/index.js";

export const TesDIComponent = (): JSX.Element => {
    const store = useStore(DIStore);

    return (
        <div>
            {store.diService.seed}
        </div>
    );
};
