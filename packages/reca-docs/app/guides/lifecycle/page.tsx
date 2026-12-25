import type { JSX } from "react";
import { LifecycleScreen } from "../../../src/screens/guides/lifecycle-screen.js";
import { Shell } from "../../../src/components/shell/shell.js";

const Page = (): JSX.Element => (
    <Shell>
        <LifecycleScreen />
    </Shell>
);

export default Page;
