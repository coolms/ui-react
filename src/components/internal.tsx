import { useLayoutEffect, useRef, type MouseEvent, type ReactNode, type RefObject } from 'react';

/**
 * A password eye's focus: a pointer press leaves the typing in its field (the press takes no focus, and the field has
 * it after). When the field had the focus before the press, its caret and selection stay where they were; when the
 * focus was elsewhere, the caret goes to the end. A key press on the eye keeps the focus on the eye. `revealed` is the
 * eye's state; `field` goes on the input, `onMouseDown` and `pressed` on the eye (`pressed` from its click handler).
 */
export function useRevealFocus(revealed: boolean): { field: RefObject<HTMLInputElement | null>; onMouseDown: (event: MouseEvent) => void; pressed: (event: MouseEvent) => void } {
    const field = useRef<HTMLInputElement | null>(null);
    const refocus = useRef(false);
    // The field's selection when the press began, or null when the field did not have the focus.
    const kept = useRef<{ start: number; end: number; direction: 'forward' | 'backward' | 'none' } | null>(null);
    useLayoutEffect(() => {
        if (!refocus.current) return;
        refocus.current = false;
        const input = field.current;
        if (input === null) return;
        input.focus();
        const was = kept.current;
        kept.current = null;
        if (was !== null) {
            input.setSelectionRange(was.start, was.end, was.direction);
            return;
        }
        const end = input.value.length;
        input.setSelectionRange(end, end);
    }, [revealed]);
    return {
        field,
        onMouseDown: (event) => {
            event.preventDefault();
            const input = field.current;
            kept.current = input !== null && input.ownerDocument.activeElement === input && input.selectionStart !== null && input.selectionEnd !== null
                ? { start: input.selectionStart, end: input.selectionEnd, direction: input.selectionDirection ?? 'none' }
                : null;
        },
        // A click a key made has no pointer count (detail 0).
        pressed: (event) => { if (event.detail > 0) refocus.current = true; },
    };
}

/** A component's words: the app's where it gives them, the default where it does not, a word given as undefined included. */
export function withDefaults<T extends object>(defaults: T, given: Partial<T> | undefined): T {
    const words = { ...defaults };
    for (const key of Object.keys(given ?? {}) as Array<keyof T>) {
        const word = given?.[key];
        if (word !== undefined) words[key] = word as T[keyof T];
    }
    return words;
}

/** Class names, the falsy ones left out. */
export function cx(...names: ReadonlyArray<string | false | null | undefined>): string {
    return names.filter(Boolean).join(' ');
}

/** The kit's few glyphs, inline: no icon font, no dependency. Decorative - the text beside them carries the meaning. */
export function Glyph({ name }: { name: 'lock' | 'spinner' | 'back' | 'close' | 'warning' | 'check' | 'info' }): ReactNode {
    const common = { width: 16, height: 16, viewBox: '0 0 16 16', 'aria-hidden': true, focusable: false } as const;
    switch (name) {
        case 'lock':
            return (
                <svg {...common} className="cms-glyph">
                    <path fill="currentColor" d="M5 7V5a3 3 0 1 1 6 0v2h.5A1.5 1.5 0 0 1 13 8.5v5A1.5 1.5 0 0 1 11.5 15h-7A1.5 1.5 0 0 1 3 13.5v-5A1.5 1.5 0 0 1 4.5 7H5Zm1.5 0h3V5a1.5 1.5 0 0 0-3 0v2Z" />
                </svg>
            );
        case 'spinner':
            return (
                <svg {...common} className="cms-glyph cms-spinner">
                    <circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="28" strokeDashoffset="10" />
                </svg>
            );
        case 'back':
            return (
                <svg {...common} className="cms-glyph">
                    <path fill="currentColor" d="M10.7 2.3a1 1 0 0 1 0 1.4L6.4 8l4.3 4.3a1 1 0 0 1-1.4 1.4l-5-5a1 1 0 0 1 0-1.4l5-5a1 1 0 0 1 1.4 0Z" />
                </svg>
            );
        case 'close':
            return (
                <svg {...common} className="cms-glyph">
                    <path fill="currentColor" d="M3.3 3.3a1 1 0 0 1 1.4 0L8 6.6l3.3-3.3a1 1 0 1 1 1.4 1.4L9.4 8l3.3 3.3a1 1 0 0 1-1.4 1.4L8 9.4l-3.3 3.3a1 1 0 0 1-1.4-1.4L6.6 8 3.3 4.7a1 1 0 0 1 0-1.4Z" />
                </svg>
            );
        case 'warning':
            return (
                <svg {...common} className="cms-glyph">
                    <path fill="currentColor" d="M8.9 1.5a1 1 0 0 0-1.8 0l-6 11A1 1 0 0 0 2 14h12a1 1 0 0 0 .9-1.5l-6-11ZM8 5a1 1 0 0 1 1 1v3a1 1 0 0 1-2 0V6a1 1 0 0 1 1-1Zm0 7.5A1 1 0 1 1 8 10.5a1 1 0 0 1 0 2Z" />
                </svg>
            );
        case 'check':
            return (
                <svg {...common} className="cms-glyph">
                    <path fill="currentColor" d="M13.7 4.3a1 1 0 0 1 0 1.4l-6 6a1 1 0 0 1-1.4 0l-3-3a1 1 0 1 1 1.4-1.4L7 9.6l5.3-5.3a1 1 0 0 1 1.4 0Z" />
                </svg>
            );
        case 'info':
            return (
                <svg {...common} className="cms-glyph">
                    <path fill="currentColor" d="M8 1a7 7 0 1 1 0 14A7 7 0 0 1 8 1Zm0 5.5a1 1 0 0 0-1 1V11a1 1 0 1 0 2 0V7.5a1 1 0 0 0-1-1ZM8 4a1 1 0 1 0 0 2 1 1 0 0 0 0-2Z" />
                </svg>
            );
    }
}
