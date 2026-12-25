import { DependencyInjectionScreen } from "../../../src/screens/guides/dependency-injection-screen.js";
import type { JSX } from "react";
import { Shell } from "../../../src/components/shell/shell.js";

const Page = (): JSX.Element => (
    <Shell>
        <DependencyInjectionScreen />
    </Shell>
);

export default Page;
