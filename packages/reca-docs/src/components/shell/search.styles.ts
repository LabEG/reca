import styled from "@emotion/styled";

export const searchTrigger = styled("button")`
    display: flex;
    align-items: center;
    gap: 8px;
    margin-right: 14px;
    padding: 7px 10px;
    background: #f8fafd;
    border: 1px solid #dbe3ef;
    border-radius: 8px;
    color: #40516a;
    font: inherit;
    font-size: 0.88rem;
    cursor: pointer;
    &:hover, &:focus-visible { color: #1159ac; border-color: #9abbdf; }
    kbd { margin-left: 46px; padding: 1px 5px; background: white; border: 1px solid #dbe3ef; border-radius: 4px; }
    @media (max-width: 700px) {
        span, kbd { display: none; }
        margin-right: 2px;
        padding: 10px;
        background: transparent;
        border: 0;
    }
`;

export const searchPanel = styled("div")`
    .field { display: flex; align-items: center; gap: 12px; border-bottom: 1px solid #dbe3ef; padding: 14px 18px; }
    input { flex: 1; min-width: 0; font: inherit; font-size: 1rem; border: none; outline: none; }
    small { display: block; padding: 16px 22px 6px; color: #53657d; font-weight: 600; }
    ul { list-style: none; padding: 6px 10px 12px; overflow-y: auto; max-height: 52dvh; }
    li { padding: 10px 12px; cursor: pointer; border-radius: 7px; overflow-wrap: anywhere; }
    li.Mui-focused { background: #eaf3ff; color: #1159ac; }
    li span { font-size: 0.86rem; color: #53657d; }
    li strong + span { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; overflow: hidden; margin-top: 3px; }
    mark { background-color: #ffeda9; color: #16263d; }
    p { padding: 0 22px 24px; }
`;
