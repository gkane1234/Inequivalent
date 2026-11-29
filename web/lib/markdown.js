import { marked, Renderer } from "../vendor/marked.esm.js";
import { renderToString } from "../vendor/katex/katex.mjs";

const TOKEN = "@@MATH";

/**
 * Render notes markdown. Math is pulled out first so `_` and `*` in TeX are
 * not treated as emphasis, then typeset with KaTeX.
 *
 * Display math: `$$...$$`, `\[...\]`, or a `[` line, the TeX, then a `]` line.
 * Inline math: `$...$` or `\(...\)`.
 */
export function renderMarkdown(markdown) {
  const renderer = new Renderer();
  const renderLink = renderer.link;
  renderer.link = function link(token) {
    return renderLink.call(this, token).replace("<a ", '<a target="_blank" rel="noopener noreferrer" ');
  };
  const { text, blocks } = extractMath(markdown);
  let html = marked.parse(text, { renderer, gfm: true });
  html = html.replace(new RegExp(`<p>\\s*${TOKEN}(\\d+)@@\\s*</p>`, "g"), (_, i) => typeset(blocks[Number(i)]));
  html = html.replace(new RegExp(`${TOKEN}(\\d+)@@`, "g"), (_, i) => typeset(blocks[Number(i)]));
  return html;
}

export async function loadMarkdown(url, element, failureText) {
  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`status ${response.status}`);
    element.innerHTML = renderMarkdown(await response.text());
  } catch {
    element.textContent = failureText;
  }
}

function extractMath(markdown) {
  const blocks = [];
  const stash = (tex, display) => {
    const i = blocks.length;
    blocks.push({ tex: tex.trim(), display });
    return `${TOKEN}${i}@@`;
  };
  let text = markdown.replace(/\$\$([\s\S]+?)\$\$/g, (_, tex) => stash(tex, true));
  text = text.replace(/\\\[([\s\S]+?)\\\]/g, (_, tex) => stash(tex, true));
  text = text.replace(/^[ \t]*\[[ \t]*\n([\s\S]*?)\n[ \t]*\][ \t]*$/gm, (_, tex) => stash(tex, true));
  text = text.replace(/\\\(([\s\S]+?)\\\)/g, (_, tex) => stash(tex, false));
  text = text.replace(/\$([^$\n]+?)\$/g, (_, tex) => stash(tex, false));
  return { text, blocks };
}

function typeset({ tex, display }) {
  return renderToString(tex, {
    displayMode: display,
    throwOnError: false,
    output: "html",
  });
}
