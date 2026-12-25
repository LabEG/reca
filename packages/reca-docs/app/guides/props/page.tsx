import type { JSX } from "react";
import { PropsScreen } from "../../../src/screens/guides/props-screen.js";
import { Shell } from "../../../src/components/shell/shell.js";

const Page = (): JSX.Element => (
    <Shell>
        <PropsScreen />
    </Shell>
);

export default Page;
