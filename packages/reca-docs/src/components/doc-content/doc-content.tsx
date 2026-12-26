"use client";

import { type JSX, useEffect, useRef } from "react";
import { docArticle as DocArticle } from "./doc-content.styles.js";
import Prism from "./prism.js";
import { anchorHeadings } from "../../search.js";

const detectLanguage = (code: string): string => {
    const trimmed = code.trim();
    if ((/^\{[\s\S]*"compilerOptions"/u).test(trimmed)) {
        return "json";
    }
    if ((/^\{[\s\S]*"[^"]+"\s*:/u).test(trimmed) && !trimmed.includes("import") && !trimmed.includes("export")) {
        return "json";
    }
    if ((/^(?:npm |yarn |pnpm |npx |#|require:)/u).test(trimmed)) {
        return "bash";
    }
    if (trimmed.startsWith("require:") || trimmed.startsWith("spec:")) {
        return "yaml";
    }
    return "tsx";
};

interface IDocContent {
    readonly children: React.ReactNode;
}

export const DocContent = ({ children }: IDocContent): JSX.Element => {
    const ref = useRef<HTMLElement>(null);

    useEffect(() => {
        if (!ref.current) {
            return;
        }

        // Wrap bare tables in a scrollable container (only once)
        ref.current.querySelectorAll("table").forEach((table) => {
            if (table.parentElement?.classList.contains("table-scroll") === true) {
                return;
            }
            const wrapper = document.createElement("div");
            wrapper.className = "table-scroll";
            table.parentNode?.insertBefore(wrapper, table);
            wrapper.appendChild(table);
        });

        const codeBlocks = ref.current.querySelectorAll("pre > code");
        codeBlocks.forEach((block) => {
            if (!block.className.includes("language-")) {
                const lang = detectLanguage(block.textContent);
                block.classList.add(`language-${lang}`);
            }
        });

        Prism.highlightAllUnder(ref.current);
        anchorHeadings(ref.current);
        const id = window.location.hash.slice(1);
        if (id) {
            document.getElementById(id)?.scrollIntoView();
        }
    }, [children]);

    return <DocArticle ref={ref}>{children}</DocArticle>;
};
