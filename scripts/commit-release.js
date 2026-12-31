import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

// Cliff Jumper would commit and tag before the workspace sync scripts run.
const { version } = JSON.parse(readFileSync("package.json", "utf8"));
execFileSync("git", [
    "commit", "-m", `chore(reca): release reca@${version}`, "--",
    "package.json", "package-lock.json", "CHANGELOG.md",
    "packages/reca/package.json", "packages/reca/CHANGELOG.md", "packages/reca-docs/package.json"
], { stdio: "inherit" });
execFileSync("git", ["tag", `v${version}`], { stdio: "inherit" });
