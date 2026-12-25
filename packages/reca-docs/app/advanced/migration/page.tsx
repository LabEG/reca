import type { JSX } from "react";
import { MigrationScreen } from "../../../src/screens/advanced/migration-screen.js";
import { Shell } from "../../../src/components/shell/shell.js";

const Page = (): JSX.Element => (
    <Shell>
        <MigrationScreen />
    </Shell>
);

export default Page;
