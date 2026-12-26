import styled from "@emotion/styled";

export const docArticle = styled("article")`
    line-height: 1.72;
    color: #34445a;
    width: 100%;
    max-width: 56rem;
    margin: 0 auto;

    h1, h2, h3 {
        scroll-margin-top: 84px;
        color: #16263d;
        line-height: 1.3;
        letter-spacing: -0.02em;
        text-wrap: balance;
        overflow-wrap: anywhere;
    }

    h1 {
        font-size: 2.15rem;
        font-weight: 700;
        margin-bottom: 16px;
        letter-spacing: -0.035em;
    }

    h2 {
        font-size: 1.4rem;
        font-weight: 600;
        margin-top: 40px;
        margin-bottom: 16px;
        padding-bottom: 10px;
        border-bottom: 1px solid #e1e7ef;
    }

    h3 {
        font-size: 1.15rem;
        font-weight: 600;
        margin-top: 28px;
        margin-bottom: 8px;
    }

    /* Tablet: 600px – 899px */
    @media (max-width: 899px) {
        h1 { font-size: 1.9rem; }
        h2 { font-size: 1.25rem; margin-top: 32px; }
        h3 { font-size: 1.05rem; margin-top: 22px; }
    }

    /* Mobile: < 600px */
    @media (max-width: 599px) {
        line-height: 1.7;
        h1 { font-size: 1.7rem; }
        h2 { font-size: 1.25rem; margin-top: 28px; }
        h3 { font-size: 1.08rem; margin-top: 20px; }
    }

    p {
        margin-bottom: 16px;
        overflow-wrap: break-word;
        word-break: break-word;
    }

    code {
        background: #eff4fc;
        color: #194f91;
        padding: 2px 5px;
        border-radius: 4px;
        font-size: 0.88em;
        font-family: 'Fira Code', 'Consolas', 'Monaco', monospace;
        overflow-wrap: anywhere;
    }

    pre {
        background: #192336;
        color: #dce5f6;
        padding: 20px 24px;
        border-radius: 10px;
        overflow-x: auto;
        scrollbar-color: #53647f transparent;
        max-width: 100%;
        margin-bottom: 24px;
        font-size: 0.88rem;
        line-height: 1.6;

        @media (max-width: 599px) {
            padding: 14px 16px;
            font-size: 0.82rem;
            border-radius: 6px;
        }

        code {
            background: none;
            padding: 0;
            color: inherit;
            font-size: inherit;
        }

        .token.comment,
        .token.prolog,
        .token.doctype,
        .token.cdata {
            color: #a4b4cd;
            font-style: italic;
        }

        .token.punctuation {
            color: #bac2de;
        }

        .token.property,
        .token.tag,
        .token.boolean,
        .token.number,
        .token.constant,
        .token.symbol {
            color: #fab387;
        }

        .token.selector,
        .token.attr-name,
        .token.string,
        .token.char,
        .token.builtin {
            color: #a6e3a1;
        }

        .token.operator,
        .token.entity,
        .token.url,
        .language-css .token.string,
        .style .token.string {
            color: #89dceb;
        }

        .token.atrule,
        .token.attr-value,
        .token.keyword {
            color: #cba6f7;
        }

        .token.function,
        .token.class-name {
            color: #89b4fa;
        }

        .token.regex,
        .token.important,
        .token.variable {
            color: #f9e2af;
        }

        .token.important,
        .token.bold {
            font-weight: bold;
        }

        .token.italic {
            font-style: italic;
        }

        .token.generic-method .token.function {
            color: #89b4fa;
        }
    }

    ul, ol {
        margin-bottom: 16px;
        padding-left: 24px;
    }

    li {
        margin-bottom: 8px;
        overflow-wrap: anywhere;
    }

    li::marker {
        color: #286fc0;
        font-weight: 600;
    }

    hr {
        margin: 32px 0;
        border: 0;
        border-top: 1px solid #dfe6ef;
    }

    .MuiAlert-root {
        border-radius: 8px;
        line-height: 1.6;
        font-size: 0.94rem;
        overflow-wrap: anywhere;
    }

    blockquote {
        border-left: 3px solid #2876d0;
        padding: 12px 20px;
        background: #f0f7ff;
        margin-bottom: 16px;
        border-radius: 0 8px 8px 0;

        p:last-child {
            margin-bottom: 0;
        }
    }

    /* Scrollable table container injected by DocContent */
    .table-scroll {
        width: 100%;
        overflow-x: auto;
        -webkit-overflow-scrolling: touch;
        margin-bottom: 24px;
        border: 1px solid #dce4ef;
        border-radius: 9px;
    }

    table {
        width: 100%;
        min-width: 480px;
        border-collapse: collapse;
        margin-bottom: 0;
        font-size: 0.9rem;
        line-height: 1.55;
    }

    th, td {
        padding: 12px 16px;
        text-align: left;
        vertical-align: top;
    }

    tbody tr {
        border-top: 1px solid #e4eaf2;
    }

    tbody tr:nth-child(even) {
        background: #f8fafd;
    }

    tbody tr:hover {
        background: #edf5ff;
    }

    th {
        background: #eef3fa;
        color: #223b5c;
        font-weight: 600;
    }

    @media (max-width: 599px) {
        th, td {
            padding: 8px 10px;
            font-size: 0.82rem;
        }
    }

    strong {
        color: #1c304c;
        font-weight: 600;
    }

    img {
        max-width: 100%;
        height: auto;
    }

    /* Long URLs and identifiers in paragraphs should wrap */
    a {
        color: #125bad;
        text-decoration: underline;
        text-underline-offset: 3px;
        text-decoration-color: #9dc2e9;
        overflow-wrap: break-word;
        word-break: break-word;

        &:hover, &:focus-visible {
            text-decoration-color: currentColor;
        }
    }
`;
