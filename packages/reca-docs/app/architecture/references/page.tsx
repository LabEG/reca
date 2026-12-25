import type { JSX } from "react";
import { ReferencesScreen } from "../../../src/screens/architecture/references-screen.js";
import { Shell } from "../../../src/components/shell/shell.js";

const Page = (): JSX.Element => (
    <Shell>
        <ReferencesScreen />
    </Shell>
);

export default Page;
