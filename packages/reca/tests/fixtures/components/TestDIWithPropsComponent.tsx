import { DIWithPropsStore } from "../stores/DIWithPropsStore.js";
import type { JSX } from "react";
import { useStore } from "../../../src/index.js";

export interface ITestDIWithPropsComponent {
    test: number;
}

export const TestDIWithPropsComponent = (props: ITestDIWithPropsComponent): JSX.Element => {
    const store = useStore(DIWithPropsStore, props);

    const { test } = props;

    return (
        <div>
            Seed:
            {" "}

            {store.diService.seed}

            <br />

            Props:
            {" "}

            {test}
        </div>
    );
};
