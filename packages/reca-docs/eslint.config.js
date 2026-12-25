import nextPlugin from "@next/eslint-plugin-next";
import rootStyles from "../../eslint.config.js";

export default [
    ...rootStyles,
    nextPlugin.configs["core-web-vitals"],
    {
        ignores: ["next-env.d.ts"]
    }
];
