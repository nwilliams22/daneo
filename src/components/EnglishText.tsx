import { useEffect } from "react";
import { useSettings } from "../state/settings";
import { setEnglishVariant, toEnglish, type EnglishVariant } from "../lib/english";

/** Every English string on screen goes through the US/UK setting (BAD-630).
 *
 *  Rather than wrap hundreds of literals and every content field, one
 *  observer rewrites text nodes and readable attributes as React writes them.
 *  It runs as a microtask after each DOM mutation, before the browser paints,
 *  so the other spelling never flashes. React never reads text back, so it
 *  keeps working when a node's text has been rewritten.
 *
 *  The text React wrote is kept per node, because US spelling loses the
 *  British noun/verb split (practise/practice): switching back to UK must
 *  start from what was written, not from the US rendering. */
const ATTRIBUTES = ["aria-label", "placeholder", "title", "alt"];
const written = new WeakMap<Node, string>();
const shown = new WeakMap<Node, string>();
const attrWritten = new WeakMap<Element, Map<string, string>>();
const attrShown = new WeakMap<Element, Map<string, string>>();

function skip(node: Node): boolean {
  const parent = node.nodeType === Node.TEXT_NODE ? node.parentElement : node as Element;
  return !!parent?.closest("script, style, textarea, input, [contenteditable], [data-english-raw]");
}

function rewriteText(node: Text, variant: EnglishVariant) {
  if (skip(node)) return;
  const value = node.nodeValue ?? "";
  // A value we did not produce is new text from React: it becomes the source.
  if (shown.get(node) !== value) written.set(node, value);
  const next = toEnglish(written.get(node) ?? value, variant);
  shown.set(node, next);
  if (next !== value) node.nodeValue = next;
}

function rewriteAttribute(el: Element, name: string, variant: EnglishVariant) {
  const value = el.getAttribute(name);
  if (value === null || skip(el)) return;
  const sources = attrWritten.get(el) ?? new Map<string, string>();
  const outputs = attrShown.get(el) ?? new Map<string, string>();
  attrWritten.set(el, sources); attrShown.set(el, outputs);
  if (outputs.get(name) !== value) sources.set(name, value);
  const next = toEnglish(sources.get(name) ?? value, variant);
  outputs.set(name, next);
  if (next !== value) el.setAttribute(name, next);
}

function rewriteTree(root: Node, variant: EnglishVariant) {
  if (root.nodeType === Node.TEXT_NODE) { rewriteText(root as Text, variant); return; }
  if (root.nodeType !== Node.ELEMENT_NODE) return;
  const el = root as Element;
  ATTRIBUTES.forEach(name => rewriteAttribute(el, name, variant));
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (node.nodeType === Node.TEXT_NODE) rewriteText(node as Text, variant);
    else ATTRIBUTES.forEach(name => rewriteAttribute(node as Element, name, variant));
  }
}

/** Mount once near the root. Applies to the whole document body, including
 *  portals and fixed sheets. */
export function useEnglishText() {
  const variant = useSettings(s => s.englishVariant ?? "us");
  useEffect(() => {
    setEnglishVariant(variant);
    const root = document.body;
    rewriteTree(root, variant);
    document.title = toEnglish(document.title, variant);
    const observer = new MutationObserver(records => {
      for (const record of records) {
        if (record.type === "characterData") rewriteText(record.target as Text, variant);
        else if (record.type === "attributes" && record.attributeName) rewriteAttribute(record.target as Element, record.attributeName, variant);
        else record.addedNodes.forEach(node => rewriteTree(node, variant));
      }
    });
    observer.observe(root, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRIBUTES });
    return () => observer.disconnect();
  }, [variant]);
}
