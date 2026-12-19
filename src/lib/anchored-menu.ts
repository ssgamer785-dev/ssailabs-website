/**
 * Where a small menu opened from a button goes: right under the button, its
 * right edge lined up with the button's (so it opens beside the ⋯ at a card's
 * top-right corner); above the button instead when there is not room below;
 * and always inside the area the person can actually see. Pure, so the rules
 * are unit-tested without a browser.
 */
export interface Box { top: number; left: number; right: number; bottom: number }
export interface MenuPlacement { top: number; left: number; placement: 'below' | 'above' }

export function placeMenu(anchor: Box, menu: { width: number; height: number }, bounds: Box, gap = 4, margin = 8): MenuPlacement {
  const minLeft = bounds.left + margin;
  const maxLeft = bounds.right - margin - menu.width;
  const left = Math.max(minLeft, Math.min(anchor.right - menu.width, maxLeft));

  const below = anchor.bottom + gap;
  const above = anchor.top - gap - menu.height;
  const roomBelow = bounds.bottom - margin - below;
  const roomAbove = above - (bounds.top + margin);
  if (roomBelow >= menu.height) return { top: below, left, placement: 'below' };
  if (roomAbove >= 0) return { top: above, left, placement: 'above' };
  // Neither side fits whole (a very short screen): the side with more room, kept on screen.
  const placement = roomBelow + menu.height >= -roomAbove ? 'below' : 'above';
  const top = Math.max(bounds.top + margin, Math.min(placement === 'below' ? below : above, bounds.bottom - margin - menu.height));
  return { top, left, placement };
}

/** The part of the screen a menu may use: the visible viewport, inside the app's frame, above the bottom bar. */
export function menuBounds(anchor: Element): Box {
  const vv = typeof window !== 'undefined' ? window.visualViewport : null;
  let box: Box = vv
    ? { top: vv.offsetTop, left: vv.offsetLeft, right: vv.offsetLeft + vv.width, bottom: vv.offsetTop + vv.height }
    : { top: 0, left: 0, right: window.innerWidth, bottom: window.innerHeight };
  const frame = anchor.closest('.phone-frame');
  if (frame) box = intersect(box, frame.getBoundingClientRect());
  const nav = frame?.querySelector('.app-nav') ?? null;
  if (nav) {
    const r = nav.getBoundingClientRect();
    if (r.height > 0 && r.top > box.top && r.top < box.bottom) box = { ...box, bottom: r.top };
  }
  return box;
}

/** The visible part of the nearest scrolling area holding `el` (where its button can be seen at all). */
export function visibleArea(el: Element): Box {
  let box: Box = { top: 0, left: 0, right: window.innerWidth, bottom: window.innerHeight };
  for (let node = el.parentElement; node; node = node.parentElement) {
    const overflowY = getComputedStyle(node).overflowY;
    if (overflowY === 'auto' || overflowY === 'scroll') { box = intersect(box, node.getBoundingClientRect()); break; }
  }
  return box;
}

function intersect(a: Box, b: Box): Box {
  return { top: Math.max(a.top, b.top), left: Math.max(a.left, b.left), right: Math.min(a.right, b.right), bottom: Math.min(a.bottom, b.bottom) };
}
