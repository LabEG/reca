import type { JSX } from "react";
import { ServiceLayerScreen } from "../../../src/screens/architecture/service-layer-screen.js";
import { Shell } from "../../../src/components/shell/shell.js";

const Page = (): JSX.Element => (
    <Shell>
        <ServiceLayerScreen />
    </Shell>
);

export default Page;
