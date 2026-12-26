import { readFileSync, writeFileSync } from "node:fs";
import { JSDOM } from "jsdom";
import { indexArticle } from "../src/search.ts";
import { navigation } from "../src/navigation.ts";

const entries = navigation.flatMap(({ items }) => items.flatMap(({ path }) => {
    const html = readFileSync(`out${path}.html`, "utf8");
    const article = JSDOM.fragment(html).querySelector("article");
    if (!article) {
        throw new Error(`Missing article: ${path}`);
    }
    return indexArticle(article, path);
}));

writeFileSync("out/search.json", JSON.stringify(entries));
