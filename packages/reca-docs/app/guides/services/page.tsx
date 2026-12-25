import type { JSX } from "react";
import { ServicesScreen } from "../../../src/screens/guides/services-screen.js";
import { Shell } from "../../../src/components/shell/shell.js";

const Page = (): JSX.Element => (
    <Shell>
        <ServicesScreen />
    </Shell>
);

export default Page;
