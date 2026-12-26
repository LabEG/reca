export interface ISection {
    readonly path: string;
    readonly title: string;
    readonly text: string;
}

// Keep search links and hydrated headings in sync, including repeated headings such as "Example".
export const anchorHeadings = (article: HTMLElement): void => {
    const used = new Set<string>();
    for (const heading of article.querySelectorAll("h2, h3")) {
        const slug = heading.id || heading.textContent.trim().toLowerCase()
            .replace(/[^a-z0-9]+/gu, "-")
            .replace(/^-|-$/gu, "") || "section";
        let id = slug;
        for (let suffix = 2; used.has(id); suffix += 1) {
            id = `${slug}-${String(suffix)}`;
        }
        heading.id = id;
        used.add(id);
    }
};

export const indexArticle = (article: HTMLElement, path: string): ISection[] => {
    anchorHeadings(article);
    const sections = [];
    let current = { path, title: "", text: "" };
    for (const element of article.querySelectorAll("h1, h2, h3, p, pre, li, tr, .MuiAlert-message")) {
        const value = element.textContent.replace(/\s+/gu, " ").trim();
        if (element.matches("h1, h2, h3")) {
            current = { path: element.id ? `${path}#${element.id}` : path, title: value, text: "" };
            sections.push(current);
        } else {
            current.text += ` ${value}`;
        }
    }
    return sections;
};
