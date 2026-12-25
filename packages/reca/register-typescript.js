import "reflect-metadata";
import { API, ModuleKind, formatDiagnostics } from "typescript/sync";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { registerHooks } from "node:module";

// Node runs each spec in its own process. SSR specs install a DOM only for hydration.
if (!process.argv[1]?.endsWith(".ssr.spec.tsx")) {
    await import("global-jsdom/register");
}

const ts = new API();
process.once("exit", () => ts.close());

const { options, errors } = ts.parseConfigFile(fileURLToPath(new URL("./tsconfig.json", import.meta.url)));
if (errors.length > 0) {
    throw new Error(formatDiagnostics(errors, ts));
}

// Single-file transpilation cannot infer the package's ESM format from NodeNext.
const compilerOptions = {
    ...options,
    module: ModuleKind.ESNext,
    sourceMap: false,
    inlineSourceMap: true
};
delete compilerOptions.moduleResolution;

const toTypescriptUrl = (specifier, parentURL) => {
    if (!parentURL?.startsWith("file:") || parentURL.includes("/node_modules/") ||
        !specifier.startsWith(".") || !specifier.endsWith(".js")) {
        return null;
    }

    const url = new URL(specifier, parentURL);
    if (existsSync(url)) {
        return null;
    }

    const tsUrl = `${url.href.slice(0, -3)}.ts`;
    return [tsUrl, `${tsUrl}x`].find((candidate) => existsSync(new URL(candidate)));
};

const compile = (fileName) => {
    const { diagnostics, outputText } = ts.transpileModuleFromFile(fileName, {
        compilerOptions,
        reportDiagnostics: true
    });

    if (diagnostics?.length) {
        throw new Error(formatDiagnostics(diagnostics, ts));
    }

    return outputText;
};

const isProjectTypescriptFile = (url) => url.startsWith("file:") && (/\.tsx?$/u).test(url) && !url.includes("/node_modules/");

registerHooks({
    resolve (specifier, context, nextResolve) {
        return nextResolve(toTypescriptUrl(specifier, context.parentURL) ?? specifier, context);
    },
    load (url, context, nextLoad) {
        if (!isProjectTypescriptFile(url)) {
            return nextLoad(url, context);
        }

        return { format: "module", source: compile(fileURLToPath(url)), shortCircuit: true };
    }
});
