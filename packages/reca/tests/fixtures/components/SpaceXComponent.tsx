import type { JSX } from "react";
import { SpaceXStore } from "../stores/SpaceXStore.js";
import { useStore } from "../../../src/index.js";

export const SpaceXComponent = (): JSX.Element => {
    const store = useStore(SpaceXStore);

    return (
        <div>
            <p>
                Company:
                {" "}

                {store.companyInfo.name}
            </p>

            <p>
                Founder:
                {" "}

                {store.companyInfo.founder}
            </p>
        </div>
    );
};
