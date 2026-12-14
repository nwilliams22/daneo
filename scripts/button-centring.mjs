// Button-style link centring check (BAD-850).
//
// On phones every link gets a 44px minimum height (src/index.css). A link
// styled as a button whose own padding is shorter than that used to put the
// spare height under its label, so "Start review" sat 4–5 CSS px high.
//
// `buttonLinkCentring` is a browser expression: evaluate it in the page and
// it returns one row per visible button-style link — an `a` with a painted
// background or a border above and below — with the vertical offset between the
// centre of its text and the centre of its box. `assertButtonLinksCentred`
// throws when any offset is over `tolerance` CSS px.
export const buttonLinkCentring = `(() => {
  const painted = (s) => {
    const bg = s.backgroundColor;
    if (bg && bg !== 'transparent' && !/rgba\\(.*,\\s*0\\)$/.test(bg)) return true;
    // An outlined button has a border above and below its label. A border
    // under it alone is an underline (desktop nav tabs, "Practice these →"),
    // and a text link, not a button.
    return ['Top', 'Bottom'].every((side) =>
      parseFloat(s['border' + side + 'Width']) > 0 && s['border' + side + 'Style'] !== 'none');
  };
  return [...document.querySelectorAll('a')].flatMap((a) => {
    const box = a.getBoundingClientRect();
    const style = getComputedStyle(a);
    if (!box.width || !box.height || style.visibility === 'hidden' || !painted(style)) return [];
    const range = document.createRange();
    range.selectNodeContents(a);
    const rects = [...range.getClientRects()].filter((r) => r.width && r.height);
    if (!rects.length) return [];
    const top = Math.min(...rects.map((r) => r.top));
    const bottom = Math.max(...rects.map((r) => r.bottom));
    const offset = (top + bottom) / 2 - (box.top + box.bottom) / 2;
    return [{ text: a.textContent.trim().slice(0, 40), href: a.getAttribute('href'),
      height: Math.round(box.height * 10) / 10, offset: Math.round(offset * 10) / 10 }];
  });
})()`;

export async function assertButtonLinksCentred(evaluate, screen, tolerance = 1) {
  const links = await evaluate(buttonLinkCentring);
  const off = links.filter((l) => Math.abs(l.offset) > tolerance);
  if (off.length) throw new Error(`${screen}: button-style link label off centre by more than ${tolerance}px ${JSON.stringify(off)}`);
  return links;
}
