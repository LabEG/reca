import type { JSX } from "react";
import { RepositoryLayerScreen } from "../../../src/screens/architecture/repository-layer-screen.js";
import { Shell } from "../../../src/components/shell/shell.js";

const Page = (): JSX.Element => (
    <Shell>
        <RepositoryLayerScreen />
    </Shell>
);

export default Page;
