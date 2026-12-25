import type { JSX } from "react";
import { MochaTestingScreen } from "../../../src/screens/testing/mocha-screen.js";
import { Shell } from "../../../src/components/shell/shell.js";

const Page = (): JSX.Element => (
    <Shell>
        <MochaTestingScreen />
    </Shell>
);

export default Page;
