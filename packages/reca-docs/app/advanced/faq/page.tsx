import { FaqScreen } from "../../../src/screens/advanced/faq-screen.js";
import type { JSX } from "react";
import { Shell } from "../../../src/components/shell/shell.js";

const Page = (): JSX.Element => (
    <Shell>
        <FaqScreen />
    </Shell>
);

export default Page;
