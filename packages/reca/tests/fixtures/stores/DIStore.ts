import { Store } from "../../../src/index.js";
import { TestDIService } from "../services/TestDIService.js";
import { reflection } from "first-di";

@reflection
export class DIStore extends Store {

    public constructor (public diService: TestDIService) {
        super();
    }

}
