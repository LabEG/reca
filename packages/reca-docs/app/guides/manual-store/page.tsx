import type { JSX } from "react";
import { ManualStoreScreen } from "../../../src/screens/guides/manual-store-screen.js";
import { Shell } from "../../../src/components/shell/shell.js";

const Page = (): JSX.Element => (
    <Shell>
        <ManualStoreScreen />
    </Shell>
);

export default Page;
