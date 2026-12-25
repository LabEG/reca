import { reflection } from "first-di";

@reflection
export class TestDIService {

    public seed: number = Math.random();

}
