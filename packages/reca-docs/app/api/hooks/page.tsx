import { HooksApiScreen } from "../../../src/screens/api/hooks-api-screen.js";
import type { JSX } from "react";
import { Shell } from "../../../src/components/shell/shell.js";

const Page = (): JSX.Element => (
    <Shell>
        <HooksApiScreen />
    </Shell>
);

export default Page;
