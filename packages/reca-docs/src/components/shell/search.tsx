"use client";

import { Dialog, IconButton, useAutocomplete } from "@mui/material";
import { type ISection, indexArticle } from "../../search.js";
import { type JSX, useEffect, useRef, useState } from "react";
import { searchPanel as SearchPanel, searchTrigger as SearchTrigger } from "./search.styles.js";
import CloseIcon from "@mui/icons-material/Close";
import SearchIcon from "@mui/icons-material/Search";
import { navigation } from "../../navigation.js";
import { useRouter } from "next/navigation";

const pages = navigation.flatMap(({ items }) => items.map(({ label, path }) => ({ path, title: label, text: "" })));
const pageNames = new Map(pages.map(({ title, path }) => [path, title]));
const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
let cachedIndex: Promise<ISection[]> | null = null;

const isSection = (entry: unknown): entry is ISection => typeof entry === "object" && entry !== null &&
    "title" in entry && typeof entry.title === "string" && "text" in entry && typeof entry.text === "string" &&
    "path" in entry && typeof entry.path === "string" && pageNames.has(entry.path.split("#")[0]);

const loadIndex = async (): Promise<ISection[]> => {
    if (process.env.NODE_ENV === "development") {
        const articles = await Promise.all(pages.map(async ({ path }) => {
            const html = await (await fetch(base + path)).text();
            const article = new DOMParser().parseFromString(html, "text/html")
                .querySelector("article");
            return article ? indexArticle(article, path) : [];
        }));
        return articles.flat();
    }
    const response = await fetch(`${base}/search.json`);
    if (!response.ok) {
        throw new Error("Search index unavailable");
    }
    const data: unknown = await response.json();
    if (!Array.isArray(data) || !data.length || !data.every(isSection)) {
        throw new Error("Invalid search index");
    }
    return data;
};

const apiName = (value: string): string => value.replace(/^@|\(\)$/gu, "");

const find = (sections: ISection[], input: string): ISection[] => {
    const query = input.trim().toLowerCase();
    if (!query) {
        return pages.slice(0, 5);
    }
    const terms = query.split(/\s+/u);
    const score = ({ title, text, path }: ISection): number => {
        const heading = title.toLowerCase();
        const [page] = path.split("#");
        const label = pageNames.get(page)?.toLowerCase() ?? "";
        if (apiName(heading) === apiName(query) || (path === page && label === query)) {
            return path.startsWith("/api/") ? 5 : 4;
        }
        if (heading.includes(query)) {
            return 3;
        }
        const content = text.toLowerCase();
        const allTermsMatch = terms.every((term) => content.includes(term) || heading.includes(term) || label.includes(term));
        return content.includes(query) ? 2 : Number(allTermsMatch);
    };
    return sections.map((entry) => ({ entry, rank: score(entry) })).filter(({ rank }) => rank > 0)
        .sort((left, right) => right.rank - left.rank)
        .slice(0, 20)
        .map(({ entry }) => entry);
};

const excerpt = (text: string, query: string): JSX.Element => {
    const [term] = query.trim().split(/\s+/u);
    const position = text.toLowerCase().indexOf(term.toLowerCase());
    if (position < 0 || !term) {
        return <span>{text.slice(0, 130)}</span>;
    }
    const end = position + term.length;
    return (
        <span>
            {position > 38 && "..."}{text.slice(Math.max(0, position - 38), position)}
            <mark>{text.slice(position, end)}</mark>{text.slice(end, end + 90)}
        </span>
    );
};

interface ISearchProps {
    readonly close: () => void;
    readonly items: ISection[];
    readonly status: string;
}

const SearchBox = ({ close, items, status }: ISearchProps): JSX.Element => {
    const router = useRouter();
    const search = useAutocomplete<ISection>({
        options: items,
        getOptionLabel: (option) => option.title,
        getOptionKey: (option) => option.path,
        filterOptions: (options, state) => find(options, state.inputValue),
        open: true,
        autoHighlight: true,
        onClose: (event, reason) => {
            if (reason === "escape") {
                close();
            }
        },
        onChange: (event, item) => {
            if (item) {
                close();
                router.push(item.path);
            }
        }
    });
    const { groupedOptions, inputValue } = search;
    return (
        <SearchPanel>
            <div className="field" {...search.getRootProps()}>
                <SearchIcon color="primary" />
                <input {...search.getInputProps()} aria-label="Search documentation" placeholder="Search documentation" />
                <IconButton size="small" aria-label="Close search" onClick={close}><CloseIcon /></IconButton>
            </div>
            <small role="status">{status || (inputValue ? "Search results" : "Getting started")}</small>
            <ul {...search.getListboxProps()}>
                {groupedOptions.map((option, index) => {
                    const { key, ...props } = search.getOptionProps({ option, index });
                    return (
                        <li key={key} {...props}>
                            {option.path.includes("#") && <span>{pageNames.get(option.path.split("#")[0])} / </span>}
                            <strong>{option.title}</strong>
                            {option.text && excerpt(option.text, inputValue)}
                        </li>
                    );
                })}
            </ul>
            {!status && groupedOptions.length === 0 && <p>No matches. Try another word or API name.</p>}
        </SearchPanel>
    );
};

export const Search = (): JSX.Element => {
    const [open, setOpen] = useState(false);
    const [items, setItems] = useState<ISection[]>(pages);
    const [status, setStatus] = useState("");
    const panelRef = useRef<HTMLDivElement>(null);
    useEffect(() => {
        const handleKey = (event: KeyboardEvent): void => {
            if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
                event.preventDefault();
                setOpen(true);
            }
        };
        window.addEventListener("keydown", handleKey);
        return (): void => window.removeEventListener("keydown", handleKey);
    }, []);
    const onEnter = (): void => {
        panelRef.current?.querySelector("input")?.focus();
        if (items === pages) {
            setStatus("Loading articles...");
            cachedIndex ??= loadIndex();
            void cachedIndex.then((entries) => {
                setItems(entries);
                setStatus("");
            })
                .catch(() => {
                    cachedIndex = null;
                    setStatus("Article index unavailable. Searching page titles only.");
                });
        }
    };
    const close = (): void => setOpen(false);
    return (
        <>
            <SearchTrigger
                type="button" aria-label="Search documentation" aria-keyshortcuts="Control+k Meta+k" onClick={() => setOpen(true)}
            >
                <SearchIcon fontSize="small" /><span>Search docs</span><kbd>Ctrl K</kbd>
            </SearchTrigger>
            <Dialog open={open} onClose={close} fullWidth aria-label="Search documentation"
                slotProps={{ transition: { onEnter }, paper: { ref: panelRef, sx: { borderRadius: 3, mx: 1.5, width: "100%" } } }}>
                <SearchBox items={items} close={close} status={status} />
            </Dialog>
        </>
    );
};
