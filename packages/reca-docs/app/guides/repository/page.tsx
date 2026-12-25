import type { JSX } from "react";
import { RepositoryScreen } from "../../../src/screens/guides/repository-screen.js";
import { Shell } from "../../../src/components/shell/shell.js";

const Page = (): JSX.Element => (
    <Shell>
        <RepositoryScreen />
    </Shell>
);

export default Page;
