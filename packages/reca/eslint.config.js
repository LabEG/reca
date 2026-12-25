import rootStyles from "./../../eslint.config.js";

/** @type {import("eslint").Linter.Config} */
export default [
    ...rootStyles,
    {
        files: ["**/*.{ts,tsx}"],
        rules: {
            "@typescript-eslint/no-floating-promises": [
                "error",
                {
                    allowForKnownSafeCalls: [
                        { from: "package", name: "describe", package: "node:test" },
                        { from: "package", name: "it", package: "node:test" }
                    ]
                }
            ]
        }
    }
];
