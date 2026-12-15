import { doubleTap, isZoomed, laidOut, openZoom, pan, pinch, resize, transform, type Point, type Size, type ZoomState } from '@coolms/ui-client';
import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';

/** Two taps within this time and distance are a double tap. */
const DOUBLE_TAP_MS = 300;
const DOUBLE_TAP_PX = 24;

export interface ZoomSurfaceProps {
    /** The content's own size, at scale 1 (an image's natural size, a page's drawn size). */
    readonly content: Size;
    readonly children: ReactNode;
    /** Told when the content goes past fit-to-width or back: a viewer stops its swipe between files while zoomed. */
    readonly onZoomed?: (zoomed: boolean) => void;
    /** Told the scale after each gesture, for a host that draws the content again at it (a PDF's pages). */
    readonly onScale?: (scale: number) => void;
    readonly className?: string;
    /** The area's name for assistive technology: it takes the focus, and the keys move the content. */
    readonly label?: string;
}

/** How far an arrow key moves the content, in the box's pixels; PageUp and PageDown move most of a box. */
const KEY_STEP = 40;
/** A wheel's line, in pixels, for a wheel that counts in lines. */
const LINE_PX = 16;

/**
 * The area of a viewer that zooms: pinch and pan act on its content alone, and a double tap goes between fit-to-width
 * and twice fit at the tapped point (the zoom core of @coolms/ui-client). The header and the bar outside it stay put,
 * and the page's own zoom is left alone everywhere else: only this area takes the touch gestures. A trackpad's pinch
 * (a wheel with Ctrl) zooms it too.
 */
export function ZoomSurface({ content, children, onZoomed, onScale, className, label = 'Content' }: ZoomSurfaceProps): ReactNode {
    const box = useRef<HTMLDivElement>(null);
    const [zoom, setZoom] = useState<ZoomState>(() => openZoom({ width: 0, height: 0 }, content));
    const pointers = useRef(new Map<number, Point>());
    const lastTap = useRef<{ at: Point; time: number } | null>(null);
    const zoomed = isZoomed(zoom);
    // The latest zoom, for the wheel's listener, which is added once.
    const current = useRef(zoom);
    useEffect(() => {
        current.current = zoom;
    }, [zoom]);
    // Text stays selectable at rest; only while fingers or the pointer move the content is it held.
    const [gesturing, setGesturing] = useState(false);

    // The box's size as laid out, and again whenever it changes (a turned phone, a resized window).
    useLayoutEffect(() => {
        const el = box.current;
        if (el === null) return;
        const measure = () => setZoom((z) => resize({ ...z, content }, { width: el.clientWidth, height: el.clientHeight }));
        measure();
        const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure);
        observer?.observe(el);
        return () => observer?.disconnect();
    }, [content]);

    useEffect(() => onZoomed?.(zoomed), [zoomed, onZoomed]);

    // A trackpad's pinch comes as a wheel with Ctrl and zooms the content, never the page. A plain wheel moves the
    // content (a page taller than its box, read by scrolling), and leaves the event to the page only where the content
    // is already at its edge, so the page scrolls on past it. Listened to directly, not passively.
    useEffect(() => {
        const el = box.current;
        if (el === null) return;
        const onWheel = (event: globalThis.WheelEvent) => {
            const rect = el.getBoundingClientRect();
            if (event.ctrlKey) {
                event.preventDefault();
                setZoom((z) => pinch(z, Math.exp(-event.deltaY / 100), { x: event.clientX - rect.left, y: event.clientY - rect.top }));
                return;
            }
            const was = current.current;
            // A wheel that counts in lines (Firefox's mouse) or pages, turned into the box's pixels.
            const unit = event.deltaMode === 1 ? LINE_PX : event.deltaMode === 2 ? was.box.height : 1;
            const next = pan(was, -event.deltaX * unit, -event.deltaY * unit);
            if (next.x === was.x && next.y === was.y) return;
            event.preventDefault();
            current.current = next;
            setZoom(next);
        };
        el.addEventListener('wheel', onWheel, { passive: false });
        return () => el.removeEventListener('wheel', onWheel);
    }, []);
    useEffect(() => {
        if (laidOut(zoom)) onScale?.(zoom.scale);
    }, [zoom, onScale]);

    const local = (event: { clientX: number; clientY: number }): Point => {
        const rect = box.current?.getBoundingClientRect();
        return { x: event.clientX - (rect?.left ?? 0), y: event.clientY - (rect?.top ?? 0) };
    };

    const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
        event.currentTarget.setPointerCapture?.(event.pointerId);
        pointers.current.set(event.pointerId, local(event));
        setGesturing(true);
    };
    // The keys move the content as the wheel does: the arrows a step, PageUp and PageDown most of a box, Home and End to
    // its top and foot. A key that moves nothing is left to the page.
    const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
        if (event.target !== event.currentTarget) return;
        const page = Math.max(KEY_STEP, current.current.box.height * 0.9);
        const moves: Record<string, [number, number]> = {
            ArrowUp: [0, KEY_STEP],
            ArrowDown: [0, -KEY_STEP],
            ArrowLeft: [KEY_STEP, 0],
            ArrowRight: [-KEY_STEP, 0],
            PageUp: [0, page],
            PageDown: [0, -page],
            Home: [0, Number.MAX_SAFE_INTEGER],
            End: [0, -Number.MAX_SAFE_INTEGER],
        };
        const move = moves[event.key];
        if (move === undefined) return;
        const was = current.current;
        const next = pan(was, move[0], move[1]);
        if (next.x === was.x && next.y === was.y) return;
        event.preventDefault();
        current.current = next;
        setZoom(next);
    };
    const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
        const before = pointers.current.get(event.pointerId);
        if (before === undefined) return;
        const now = local(event);
        const others = [...pointers.current.entries()].filter(([id]) => id !== event.pointerId).map(([, at]) => at);
        if (others.length === 1) {
            // Two fingers: the scale by how far apart they moved, about the point between them.
            const other = others[0]!;
            const was = Math.hypot(before.x - other.x, before.y - other.y);
            const is = Math.hypot(now.x - other.x, now.y - other.y);
            if (was > 0) setZoom((z) => pinch(z, is / was, { x: (now.x + other.x) / 2, y: (now.y + other.y) / 2 }));
        } else if (others.length === 0) {
            setZoom((z) => pan(z, now.x - before.x, now.y - before.y));
        }
        pointers.current.set(event.pointerId, now);
    };
    const onPointerUp = (event: PointerEvent<HTMLDivElement>) => {
        const at = local(event);
        pointers.current.delete(event.pointerId);
        if (pointers.current.size > 0) return;
        setGesturing(false);
        const previous = lastTap.current;
        const time = Date.now();
        if (previous !== null && time - previous.time < DOUBLE_TAP_MS && Math.hypot(at.x - previous.at.x, at.y - previous.at.y) < DOUBLE_TAP_PX) {
            lastTap.current = null;
            setZoom((z) => doubleTap(z, at));
        } else {
            lastTap.current = { at, time };
        }
    };

    const { scale, x, y } = transform(zoom);
    return (
        <div
            ref={box}
            className={['cms-zoom', zoomed ? 'is-zoomed' : null, gesturing ? 'is-gesturing' : null, className].filter(Boolean).join(' ')}
            tabIndex={0}
            aria-label={label}
            onKeyDown={onKeyDown}
            data-zoomed={zoomed ? '' : undefined}
            // Zoomed, the fingers move the content: the viewer's swipe between files waits until it is back at fit.
            data-viewer-gestures={zoomed ? '' : undefined}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
        >
            <div className="cms-zoom__content" style={{ width: content.width, height: content.height, transform: `translate(${x}px, ${y}px) scale(${scale})` }}>
                {children}
            </div>
        </div>
    );
}
