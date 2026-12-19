import { useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { css } from '../../lib/css';
import { menuBounds, placeMenu, visibleArea, type MenuPlacement } from '../../lib/anchored-menu';

/**
 * A small menu that opens at the button that opened it (see placeMenu): below
 * it, or above it when there is no room, always on screen. Drawn on the page
 * itself rather than inside the card, so no card, list or screen edge can clip
 * it, and above everything else. It follows its button while the list scrolls,
 * and closes on a tap anywhere else, on Escape, or when its button scrolls out
 * of sight.
 */
export function AnchoredMenu({ anchor, label, onClose, testId, children }: {
  anchor: RefObject<HTMLElement | null>; label: string; onClose: () => void; testId?: string; children: ReactNode;
}) {
  const menu = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  close.current = onClose;
  const [place, setPlace] = useState<MenuPlacement | null>(null);

  useLayoutEffect(() => {
    let frame = 0;
    const update = () => {
      const a = anchor.current;
      const m = menu.current;
      if (!a || !m || !a.isConnected) { close.current(); return; }
      const r = a.getBoundingClientRect();
      const seen = visibleArea(a);
      if (r.bottom <= seen.top || r.top >= seen.bottom) { close.current(); return; }
      const next = placeMenu(r, { width: m.offsetWidth, height: m.offsetHeight }, menuBounds(a));
      setPlace(prev => (prev && prev.top === next.top && prev.left === next.left && prev.placement === next.placement ? prev : next));
    };
    update();
    const schedule = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(update); };
    const vv = window.visualViewport;
    window.addEventListener('scroll', schedule, true);
    window.addEventListener('resize', schedule);
    vv?.addEventListener('resize', schedule);
    vv?.addEventListener('scroll', schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule, true);
      window.removeEventListener('resize', schedule);
      vv?.removeEventListener('resize', schedule);
      vv?.removeEventListener('scroll', schedule);
    };
  }, [anchor]);

  useEffect(() => {
    // Capture phase: a tap anywhere else closes the menu before that tap does anything else.
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (target && (menu.current?.contains(target) || anchor.current?.contains(target))) return;
      close.current();
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      close.current();
      anchor.current?.focus();
    };
    document.addEventListener('pointerdown', onPointerDown, true);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown, true);
      document.removeEventListener('keydown', onKey);
    };
  }, [anchor]);

  // Its first item takes focus once the menu is on screen (a hidden element cannot be focused).
  const placed = place !== null;
  useEffect(() => {
    if (placed) menu.current?.querySelector<HTMLElement>('[role=menuitem]')?.focus({ preventScroll: true });
  }, [placed]);

  return createPortal(
    <div ref={menu} role="menu" aria-label={label} data-testid={testId} data-placement={place?.placement}
      // Events inside the menu stay inside it (React passes portal events up to the card otherwise).
      onPointerDown={event => event.stopPropagation()} onClick={event => event.stopPropagation()} onContextMenu={event => event.stopPropagation()}
      style={{ ...css('position:fixed;z-index:1000;background:var(--surface);border:1px solid var(--border);border-radius:12px;box-shadow:0 8px 24px rgba(var(--shadow-rgb),.16);padding:10px 14px'),
        top: place?.top ?? 0, left: place?.left ?? 0, visibility: place ? 'visible' : 'hidden' }}>
      {children}
    </div>,
    document.body,
  );
}
