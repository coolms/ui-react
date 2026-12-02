import { useEffect, useRef, useState } from 'react';

/**
 * A drawn tip's dismissal (WCAG 1.4.13): Escape hides it whether hover, keyboard focus or a press showed it, and it
 * stays hidden until both the pointer and the focus have left its control. A control is named by an id the caller
 * gives; the control marks itself `data-tip-dismissed` while `dismissed(id)`, and the stylesheet shows no tip there.
 */
export function useTipDismissal(): {
    readonly dismissed: (id: string) => boolean;
    readonly dismiss: (id: string) => void;
    readonly show: (id: string) => void;
    readonly pointerIn: (id: string) => void;
    readonly pointerOut: (id: string) => void;
    readonly focusIn: (id: string) => void;
    readonly focusOut: (id: string) => void;
} {
    // Each control's own: Escape over one and at the focus of another dismisses both.
    const [dismissedIds, setDismissedIds] = useState<ReadonlySet<string>>(new Set());
    const [hovered, setHovered] = useState<string | null>(null);
    const focused = useRef<string | null>(null);
    const hoveredNow = useRef<string | null>(null);
    const add = (id: string) => setDismissedIds(ids => (ids.has(id) ? ids : new Set([...ids, id])));
    const clear = (id: string) => setDismissedIds(ids => {
        if (!ids.has(id)) return ids;
        const next = new Set(ids);
        next.delete(id);
        return next;
    });
    // A tip shown by the pointer alone has no focus to take the key: Escape anywhere hides it.
    useEffect(() => {
        if (hovered === null) return undefined;
        const onKey = (event: globalThis.KeyboardEvent) => {
            if (event.key === 'Escape') add(hovered);
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [hovered]);

    return {
        dismissed: (id) => dismissedIds.has(id),
        dismiss: add,
        show: clear,
        pointerIn: (id) => {
            hoveredNow.current = id;
            setHovered(id);
        },
        pointerOut: (id) => {
            if (hoveredNow.current === id) hoveredNow.current = null;
            setHovered(h => (h === id ? null : h));
            if (focused.current !== id) clear(id);
        },
        focusIn: (id) => {
            focused.current = id;
        },
        focusOut: (id) => {
            if (focused.current === id) focused.current = null;
            if (hoveredNow.current !== id) clear(id);
        },
    };
}
