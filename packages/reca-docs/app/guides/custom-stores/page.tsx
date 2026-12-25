import { CustomStoresScreen } from "../../../src/screens/guides/custom-stores-screen.js";
import type { JSX } from "react";
import { Shell } from "../../../src/components/shell/shell.js";

const Page = (): JSX.Element => (
    <Shell>
        <CustomStoresScreen />
    </Shell>
);

export default Page;
