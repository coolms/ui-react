import { act, fireEvent, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createRef } from 'react';
import { ZoomSurface, type ZoomControls } from '../src';
import css from '../src/kit.css?raw';

// jsdom lays nothing out: the surface is given a 400 by 700 box, a phone's, and an 800 wide page (fit 0.5).
const PAGE = { width: 800, height: 1131 };
// jsdom has no PointerEvent: one with the pointer's id, as the browser's.
class TestPointerEvent extends MouseEvent {
    readonly pointerId: number;
    constructor(type: string, init: PointerEventInit = {}) {
        super(type, init);
        this.pointerId = init.pointerId ?? 1;
    }
}
let now = 0;
let restore: (() => void)[] = [];
beforeEach(() => {
    vi.stubGlobal('PointerEvent', TestPointerEvent);
    vi.spyOn(Date, 'now').mockImplementation(() => now);
    restore.push(() => vi.unstubAllGlobals(), () => vi.restoreAllMocks());
    for (const [prop, value] of [['clientWidth', 400], ['clientHeight', 700]] as const) {
        const before = Object.getOwnPropertyDescriptor(HTMLElement.prototype, prop);
        Object.defineProperty(HTMLElement.prototype, prop, { configurable: true, get: () => value });
        restore.push(() => (before === undefined ? delete (HTMLElement.prototype as unknown as Record<string, unknown>)[prop] : Object.defineProperty(HTMLElement.prototype, prop, before)));
    }
});
afterEach(() => {
    restore.forEach((r) => r());
    restore = [];
});

const content = (container: HTMLElement) => container.querySelector<HTMLElement>('.cms-zoom__content')!;
const surface = (container: HTMLElement) => container.querySelector<HTMLElement>('.cms-zoom')!;
const tap = (el: HTMLElement, x: number, y: number, at: number, id = 1) => {
    now = at;
    fireEvent.pointerDown(el, { pointerId: id, clientX: x, clientY: y });
    now = at + 10;
    fireEvent.pointerUp(el, { pointerId: id, clientX: x, clientY: y });
};

describe('ZoomSurface', () => {
    it('opens at fit-to-width, and takes the touch gestures on its own area only', () => {
        const { container } = render(<ZoomSurface content={PAGE}><p>Page</p></ZoomSurface>);
        expect(content(container).style.transform).toContain('scale(0.5)');
        expect(css).toMatch(/\.cms-zoom \{[^}]*touch-action: none/);
        expect(css).not.toMatch(/(html|body|:root)[^{]*\{[^}]*touch-action/);
    });

    it('a double tap zooms to twice fit at the point, says it is zoomed, and another goes back', () => {
        const onZoomed = vi.fn();
        const { container } = render(<ZoomSurface content={PAGE} onZoomed={onZoomed}><p>Page</p></ZoomSurface>);
        tap(surface(container), 100, 100, 1000);
        tap(surface(container), 100, 100, 1100);
        expect(content(container).style.transform).toContain('scale(1)');
        expect(onZoomed).toHaveBeenLastCalledWith(true);
        // Zoomed, it holds the fingers: the viewer's swipe between files waits.
        expect(surface(container)).toHaveAttribute('data-viewer-gestures');
        tap(surface(container), 100, 100, 2000);
        tap(surface(container), 100, 100, 2100);
        expect(content(container).style.transform).toContain('scale(0.5)');
        expect(onZoomed).toHaveBeenLastCalledWith(false);
        expect(surface(container)).not.toHaveAttribute('data-viewer-gestures');
    });

    it('two taps far apart in time are not a double tap', () => {
        const { container } = render(<ZoomSurface content={PAGE}><p>Page</p></ZoomSurface>);
        tap(surface(container), 100, 100, 1000);
        tap(surface(container), 100, 100, 1600);
        expect(content(container).style.transform).toContain('scale(0.5)');
    });

    it('two fingers moving apart pinch it larger', () => {
        const { container } = render(<ZoomSurface content={PAGE}><p>Page</p></ZoomSurface>);
        const el = surface(container);
        fireEvent.pointerDown(el, { pointerId: 1, clientX: 150, clientY: 300 });
        fireEvent.pointerDown(el, { pointerId: 2, clientX: 250, clientY: 300 });
        fireEvent.pointerMove(el, { pointerId: 2, clientX: 350, clientY: 300 });
        fireEvent.pointerUp(el, { pointerId: 2, clientX: 350, clientY: 300 });
        fireEvent.pointerUp(el, { pointerId: 1, clientX: 150, clientY: 300 });
        expect(content(container).style.transform).toContain('scale(1)');
    });

    it('a trackpad pinch (a wheel with Ctrl) zooms it and keeps the page from zooming; a plain wheel with nothing to move is the page\'s', () => {
        const { container } = render(<ZoomSurface content={PAGE}><p>Page</p></ZoomSurface>);
        // At fit the page is shorter than its box: a plain wheel has nothing to move and is the page's.
        const plain = new WheelEvent('wheel', { deltaY: 100, bubbles: true, cancelable: true });
        surface(container).dispatchEvent(plain);
        expect(plain.defaultPrevented).toBe(false);
        const wheel = new WheelEvent('wheel', { deltaY: -100, ctrlKey: true, clientX: 200, clientY: 300, bubbles: true, cancelable: true });
        act(() => {
            surface(container).dispatchEvent(wheel);
        });
        expect(wheel.defaultPrevented).toBe(true);
        expect(content(container).style.transform).not.toContain('scale(0.5)');
    });

    it('a plain wheel moves a page taller than its box, and leaves the page to scroll once the content is at its edge', () => {
        const TALL = { width: 800, height: 4000 };
        const { container } = render(<ZoomSurface content={TALL}><p>Page</p></ZoomSurface>);
        const up = new WheelEvent('wheel', { deltaY: -100, bubbles: true, cancelable: true });
        surface(container).dispatchEvent(up);
        // At its top already: nothing to move, the page scrolls on.
        expect(up.defaultPrevented).toBe(false);
        const down = new WheelEvent('wheel', { deltaY: 100, bubbles: true, cancelable: true });
        act(() => {
            surface(container).dispatchEvent(down);
        });
        expect(down.defaultPrevented).toBe(true);
        expect(content(container).style.transform).toContain('translate(0px, -100px)');
    });

    it('takes the focus by name, and the keys move the content: a page down, to the foot, back to the top', () => {
        const TALL = { width: 800, height: 4000 };
        const { container } = render(<ZoomSurface content={TALL} label="Report, page 1"><p>Page</p></ZoomSurface>);
        const el = surface(container);
        expect(el).toHaveAttribute('tabindex', '0');
        expect(el).toHaveAttribute('aria-label', 'Report, page 1');
        fireEvent.keyDown(el, { key: 'PageDown' });
        expect(content(container).style.transform).toContain(`translate(0px, -${700 * 0.9}px)`);
        fireEvent.keyDown(el, { key: 'End' });
        expect(content(container).style.transform).toContain(`translate(0px, -${2000 - 700}px)`);
        fireEvent.keyDown(el, { key: 'Home' });
        expect(content(container).style.transform).toContain('translate(0px, 0px)');
    });

    it('keeps its text selectable at rest, and holds selection only while a gesture moves it', () => {
        const { container } = render(<ZoomSurface content={PAGE}><p>Page</p></ZoomSurface>);
        expect(css).not.toMatch(/\.cms-zoom \{[^}]*user-select/);
        expect(css).toMatch(/\.cms-zoom\.is-gesturing \{[^}]*user-select: none/);
        fireEvent.pointerDown(surface(container), { pointerId: 1, clientX: 10, clientY: 10 });
        expect(surface(container)).toHaveClass('is-gesturing');
        fireEvent.pointerUp(surface(container), { pointerId: 1, clientX: 10, clientY: 10 });
        expect(surface(container)).not.toHaveClass('is-gesturing');
    });

    it('a wheel that counts in lines moves as far as one in pixels would, and one in pages by the box', () => {
        const TALL = { width: 800, height: 4000 };
        const { container } = render(<ZoomSurface content={TALL}><p>Page</p></ZoomSurface>);
        act(() => {
            surface(container).dispatchEvent(new WheelEvent('wheel', { deltaY: 3, deltaMode: 1, bubbles: true, cancelable: true }));
        });
        expect(content(container).style.transform).toContain('translate(0px, -48px)');
        act(() => {
            surface(container).dispatchEvent(new WheelEvent('wheel', { deltaY: 1, deltaMode: 2, bubbles: true, cancelable: true }));
        });
        expect(content(container).style.transform).toContain(`translate(0px, -${48 + 700}px)`);
    });

    it('fits a picture whole: all of it in the box and centred, a small one at its own size', () => {
        // A tall photo, 1000 by 3000, in the 400 by 700 box: whole is 700 / 3000.
        const { container, rerender } = render(<ZoomSurface content={{ width: 1000, height: 3000 }} fit="whole"><img alt="" /></ZoomSurface>);
        const whole = 700 / 3000;
        expect(content(container).style.transform).toContain(`translate(${(400 - 1000 * whole) / 2}px, 0px)`);
        expect(content(container).style.transform).toContain(`scale(${whole})`);
        // Another picture opens afresh: a 100 by 50 icon at its own size, centred.
        rerender(<ZoomSurface content={{ width: 100, height: 50 }} fit="whole"><img alt="" /></ZoomSurface>);
        expect(content(container).style.transform).toBe('translate(150px, 325px) scale(1)');
    });

    it('takes the viewer bar\'s steps: in, out, actual size, fill the width, back to the fit', () => {
        const controls = createRef<ZoomControls>();
        const scales: number[] = [];
        const { container } = render(
            <ZoomSurface content={{ width: 1000, height: 3000 }} fit="whole" controls={controls} onScale={(s) => scales.push(s)}><img alt="" /></ZoomSurface>,
        );
        const whole = 700 / 3000;
        const scale = () => Number(/scale\(([^)]+)\)/.exec(content(container).style.transform)![1]);
        act(() => controls.current!.zoom('in'));
        expect(scale()).toBeCloseTo(whole * 1.25);
        act(() => controls.current!.zoom('out'));
        expect(scale()).toBeCloseTo(whole);
        act(() => controls.current!.zoom('out'));
        expect(scale()).toBeCloseTo(whole);
        act(() => controls.current!.zoom('actual'));
        expect(scale()).toBe(1);
        expect(surface(container)).toHaveClass('is-zoomed');
        act(() => controls.current!.zoom('width'));
        expect(scale()).toBeCloseTo(0.4);
        act(() => controls.current!.zoom('fit'));
        expect(scale()).toBeCloseTo(whole);
        expect(surface(container)).not.toHaveClass('is-zoomed');
        expect(scales.at(-1)).toBeCloseTo(whole);
    });
});
