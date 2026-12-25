import labegStyle from "@labeg/code-style";
import nextPlugin from "@next/eslint-plugin-next";

export default [
    ...labegStyle,
    nextPlugin.configs["core-web-vitals"],
    {
        rules: {
            // Override here
        }
    }
];
