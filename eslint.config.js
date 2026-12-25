import labegStyle from "@labeg/code-style";

/** @type {import("eslint").Linter.Config} */
export default [
    ...labegStyle,
    {
        ignores: ["**/node_modules/**", "**/dist/**", "**/.next/**", "**/out/**"]
    }
];
