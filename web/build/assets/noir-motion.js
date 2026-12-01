// AL inventory motion — lightweight. No per-frame work: hover is pure CSS,
// JS only reacts to DOM changes (change pulse) and clicks (ripple).
import './noir-text.js';

const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const SLOTS = '.inventory-slot, .hotbar-item-slot';

/* Pulse a slot when its item or count changes. ------------------------- */
const seen = new WeakMap();
const signature = slot => `${slot.style.backgroundImage}|${slot.querySelector('.item-slot-info-wrapper')?.textContent ?? ''}`;
function check(slot) {
  const next = signature(slot);
  const previous = seen.get(slot);
  seen.set(slot, next);
  if (previous === undefined || previous === next || reduced.matches) return;
  slot.classList.remove('al-bump');
  void slot.offsetWidth; // restart the animation
  slot.classList.add('al-bump');
}
function finish(event) {
  const list = event.target.classList;
  if (event.animationName === 'al-bump') list.remove('al-bump');
}
document.addEventListener('animationend', finish);
document.addEventListener('animationcancel', finish);

new MutationObserver(records => {
  const touched = new Set();
  for (const record of records) {
    if (record.type === 'childList') {
      for (const node of record.addedNodes) {
        if (node.nodeType !== 1) continue;
        const slots = node.matches(SLOTS) ? [node] : node.querySelectorAll(SLOTS);
        for (const slot of slots) seen.set(slot, signature(slot));
      }
    }
    const element = record.target.nodeType === 1 ? record.target : record.target.parentElement;
    const slot = element?.closest?.('.inventory-slot');
    if (slot) touched.add(slot);
  }
  touched.forEach(check);
}).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['style'] });

/* Button ripple. -------------------------------------------------------- */
document.addEventListener('pointerdown', event => {
  const button = event.target.closest?.('.inventory-control-button');
  if (!button || reduced.matches) return;
  const box = button.getBoundingClientRect();
  const size = Math.max(box.width, box.height) * 2;
  const ripple = document.createElement('span');
  ripple.className = 'al-ripple';
  ripple.style.cssText = `width:${size}px;height:${size}px;left:${event.clientX - box.left - size / 2}px;top:${event.clientY - box.top - size / 2}px`;
  button.append(ripple);
  setTimeout(() => ripple.remove(), 650);
}, true);
