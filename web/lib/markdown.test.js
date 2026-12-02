import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { renderMarkdown } from "./markdown.js";

test("bracket display math becomes KaTeX, not monospace source", () => {
  const html = renderMarkdown("See\n\n[\nF(z)=\\sum_{n\\geq 0}a_n\\frac{z^n}{n!}\n]\n\nafter.");
  assert.match(html, /class="katex"/);
  assert.match(html, /katex-display/);
  assert.doesNotMatch(html, /class="md-math"/);
  assert.doesNotMatch(html, /\[F\(z\)/);
});

test("inline math keeps subscripts out of markdown emphasis", () => {
  const html = renderMarkdown("The term $a_n$ and a [paper](https://example.com).");
  assert.match(html, /class="katex"/);
  assert.doesNotMatch(html, /<em>/);
  assert.match(html, /href="https:\/\/example.com"/);
  assert.match(html, /target="_blank"/);
});

test("the ComSearch notes typeset every display block", () => {
  const source = readFileSync(new URL("../comsearch.md", import.meta.url), "utf8");
  const html = renderMarkdown(source);
  const displays = html.match(/katex-display/g) ?? [];
  assert.equal(displays.length, 8);
  assert.doesNotMatch(html, /\\frac\{z\^n\}/);
  assert.doesNotMatch(html, /\(2\^\{g-1\}\)/);
  assert.doesNotMatch(html, /class="md-math"/);
});
