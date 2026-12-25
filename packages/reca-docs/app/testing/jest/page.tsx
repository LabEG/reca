import type { JSX } from "react";
import { JestTestingScreen } from "../../../src/screens/testing/jest-screen.js";
import { Shell } from "../../../src/components/shell/shell.js";

const Page = (): JSX.Element => (
    <Shell>
        <JestTestingScreen />
    </Shell>
);

export default Page;
