import { InterfacesScreen } from "../../../src/screens/guides/interfaces-screen.js";
import type { JSX } from "react";
import { Shell } from "../../../src/components/shell/shell.js";

const Page = (): JSX.Element => (
    <Shell>
        <InterfacesScreen />
    </Shell>
);

export default Page;
