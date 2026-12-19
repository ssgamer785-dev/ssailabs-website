import { describe, expect, it } from 'bun:test';
import { placeMenu, type Box } from './anchored-menu';

// An iPhone SE-sized screen with a bottom bar from y=495; the ⋯ button 23px tall at the card's top-right.
const screen: Box = { top: 0, left: 0, right: 320, bottom: 495 };
const button = (top: number): Box => ({ top, left: 279, right: 308, bottom: top + 23 });
const menu = { width: 150, height: 44 };

describe('placeMenu', () => {
  it('opens right under the button, its right edge lined up with the button', () => {
    expect(placeMenu(button(100), menu, screen)).toEqual({ top: 127, left: 158, placement: 'below' });
  });

  it('opens above the button when there is not room below (a post near the bottom bar)', () => {
    const p = placeMenu(button(450), menu, screen);
    expect(p.placement).toBe('above');
    expect(p.top).toBe(450 - 4 - 44);
    expect(p.top + menu.height).toBeLessThanOrEqual(450);
  });

  it('never leaves the screen sideways', () => {
    expect(placeMenu({ top: 100, left: 2, right: 30, bottom: 123 }, menu, screen).left).toBe(8);
    expect(placeMenu({ top: 100, left: 300, right: 340, bottom: 123 }, menu, screen).left).toBe(320 - 8 - 150);
  });

  it('on a screen too short for either side, stays fully visible on the roomier side', () => {
    const short: Box = { top: 0, left: 0, right: 320, bottom: 60 };
    const p = placeMenu({ top: 10, left: 279, right: 308, bottom: 33 }, menu, short);
    expect(p.top).toBeGreaterThanOrEqual(8);
    expect(p.top + menu.height).toBeLessThanOrEqual(60);
  });

  it('respects a bounds area that does not start at 0 (desktop phone frame, keyboard-shifted viewport)', () => {
    const frame: Box = { top: 40, left: 445, right: 835, bottom: 884 };
    const p = placeMenu({ top: 60, left: 790, right: 819, bottom: 83 }, menu, frame);
    expect(p).toEqual({ top: 87, left: 669, placement: 'below' });
  });
});
