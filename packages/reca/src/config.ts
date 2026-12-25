/* eslint-disable max-classes-per-file */

import type { ClassConstructor } from "first-di/dist/typings/class-constructor.js";
import { resolve } from "first-di";

const runtime: Record<string, unknown> & { process?: { versions?: { node?: string } } } = globalThis;

export class DiConfig {

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    public resolver: <T extends object>(constructor: ClassConstructor<T>, options?: any) => T = resolve;

}

export class Config {

    public di: DiConfig = new DiConfig();

    public readonly isBrowser = (runtime.process?.versions?.node ?? "") === "";

}

export const config = new Config();
