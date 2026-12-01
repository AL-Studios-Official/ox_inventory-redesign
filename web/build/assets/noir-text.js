// Only changed texts are fitted. All layout reads are batched before font writes.
const selector = '.inventory-slot-label-text, .item-slot-info-wrapper, .item-slot-price-wrapper, .item-slot-currency-wrapper, .item-notification-action-box, .inventory-weight p';
const dirty = new Set();
const cache = new WeakMap();
let frame = 0;
let resizeTimer = 0;
function queue(element) {
  if (!element || element.closest('.noir-card-preview')) return;
  dirty.add(element);
  if (!frame) frame = requestAnimationFrame(fitChanged);
}
function collect(node) {
  if (node.nodeType !== 1 || node.closest('.noir-card-preview')) return;
  if (node.matches(selector)) queue(node);
  node.querySelectorAll(selector).forEach(queue);
}
function read(element, base) {
  const style = getComputedStyle(element);
  let available = element.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
  const parts = element.matches('.item-slot-info-wrapper') ? [...element.children] : [element];
  const range = document.createRange();
  const width = parts.reduce((sum, part) => {
    range.selectNodeContents(part);
    return sum + range.getBoundingClientRect().width;
  }, 0);
  available -= Math.max(0, parts.length - 1) * (parseFloat(style.columnGap) || 0);
  // Currency glyphs already contribute to the DOM Range bounds.
  const current = parseFloat(style.fontSize);
  const size = width > available ? Math.max(.5, current * Math.max(1, available - 1) / width) : current;
  return { element, base: base || current, size, available, width };
}
function fitChanged() {
  frame = 0;
  const work = [];
  for (const element of dirty) {
    if (!element.isConnected) continue;
    const text = element.textContent;
    const previous = cache.get(element);
    if (previous?.text === text && previous.viewport === `${innerWidth}:${innerHeight}`) continue;
    // Reset fonts as a write-only batch; measure after all resets are complete.
    element.style.removeProperty('font-size');
    work.push(element);
  }
  dirty.clear();
  const sizes = work.map(element => read(element));
  for (const result of sizes) {
    if (result.size < result.base) result.element.style.fontSize = `${result.size.toFixed(2)}px`;
  }
  // One batched correction handles tabular numerals and width rounding.
  const corrections = sizes.filter(result => result.size < result.base).map(result => read(result.element, result.base));
  for (const result of corrections) {
    if (result.width > result.available) result.element.style.fontSize = `${result.size.toFixed(2)}px`;
  }
  for (const element of work) cache.set(element, { text: element.textContent, viewport: `${innerWidth}:${innerHeight}` });
}
new MutationObserver(records => {
  for (const record of records) {
    const target = record.target.nodeType === 1 ? record.target : record.target.parentElement;
    if (!target || target.closest('.noir-card-preview')) continue;
    const text = target.closest(selector);
    if (text) queue(text);
    if (record.type === 'childList') record.addedNodes.forEach(collect);
  }
}).observe(document.body, { childList: true, subtree: true, characterData: true });
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => collect(document.body), 100);
});
document.fonts?.ready.then(() => collect(document.body));
collect(document.body);
