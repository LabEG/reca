import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const root = join(import.meta.dirname, "..");
const check = process.argv.includes("--check");
const read = (file) => JSON.parse(readFileSync(join(root, file), "utf8"));
const { version } = read("package.json");
const lock = read("package-lock.json");

const sync = (manifest, name) => {
    if (check && manifest.version !== version) {
        throw new Error(`${name}: expected ${version}, got ${manifest.version}. Run npm run sync-version.`);
    }
    manifest.version = version;
};

const save = (file, data) => {
    if (!check) {
        writeFileSync(join(root, file), `${JSON.stringify(data, null, 2)}\n`);
    }
};

sync(lock, "package-lock.json");
sync(lock.packages[""], "package-lock.json (root)");
for (const workspace of ["packages/reca", "packages/reca-docs"]) {
    const file = `${workspace}/package.json`;
    const manifest = read(file);
    sync(manifest, file);
    sync(lock.packages[workspace], `package-lock.json (${workspace})`);
    save(file, manifest);
}
save("package-lock.json", lock);
process.stdout.write(`Workspace versions: ${version}\n`);
