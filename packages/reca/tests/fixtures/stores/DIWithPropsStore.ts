import type { ITestDIWithPropsComponent } from "../components/TestDIWithPropsComponent.js";
import { Store } from "../../../src/index.js";
import { TestDIService } from "../services/TestDIService.js";
import { reflection } from "first-di";

@reflection
export class DIWithPropsStore<P extends ITestDIWithPropsComponent> extends Store<P> {

    public test: number = 0;

    public constructor (
        public diService: TestDIService,
        props: P
    ) {
        super();

        this.test = props.test;
    }

}
