import {
    chooseItem,
    clearTyped,
    closeSplitButton,
    createSplitButton,
    focusMoved,
    hasMenu,
    pressKey,
    pressPrimary,
    toggleMenu,
    typeAhead,
    type SplitButtonAnswer,
    type SplitButtonKey,
    type SplitButtonState,
} from '@coolms/ui-client';
import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { cx, Glyph } from './internal.js';

/** One further action of a split button, in its menu. */
export interface SplitButtonAction {
    readonly id: string;
    /** The item's words; also what type-ahead matches. */
    readonly label: string;
    /** Why it cannot run now, in the host's words; set, it stays in the menu, reached by the keys, and says this. */
    readonly disabledReason?: string | null;
    readonly onSelect: () => void;
}

export interface SplitButtonProps {
    /** The primary action: one press, never in the menu. */
    readonly label: ReactNode;
    readonly onPress: () => void;
    /** Why the primary cannot run now; set, it stays pressable and a press says this instead of running. */
    readonly disabledReason?: string | null;
    /** The primary is running: it keeps its place and says so (aria-busy). */
    readonly busy?: boolean;
    readonly busyLabel?: ReactNode;
    /** The further actions; none, no arrow, a plain button. */
    readonly actions: readonly SplitButtonAction[];
    /** The arrow's accessible name. */
    readonly moreLabel?: string;
    /** The menu's accessible name. */
    readonly menuLabel?: string;
    readonly variant?: 'primary' | 'secondary';
    /** A refused press (the primary, or a disabled item): the reason, for the host to say where it says such things. */
    readonly onRefused?: (reason: string) => void;
    readonly icon?: ReactNode;
    readonly className?: string;
}

const KEYS: ReadonlySet<string> = new Set<SplitButtonKey>(['ArrowDown', 'ArrowUp', 'Home', 'End', 'Enter', ' ', 'Escape', 'Tab']);
/** How long the letters typed into the open menu are kept before a new word starts. */
const TYPE_AHEAD_PAUSE_MS = 500;
const PRIMARY_ID = '\u0000primary';

/**
 * One primary action with its further actions beside it (contract component `split-button`: default, with-menu,
 * open, primary-refused, item-refused, busy), drawn on the split button core of @coolms/ui-client, which holds the
 * menu, its keys, its focus and the refusals. The primary is always one press: refused, it stays pressable,
 * aria-disabled, and says its reason. The arrow is a menu button of its own (aria-haspopup="menu"); its menu is the
 * kit's menu, below the button and kept inside the viewport. A disabled item stays in the menu, reached by the arrows,
 * Home, End and type-ahead, with its reason under its label; choosing it says the reason and the menu stays open.
 */
export function SplitButton({
    label,
    onPress,
    disabledReason = null,
    busy = false,
    busyLabel,
    actions,
    moreLabel = 'More actions',
    menuLabel,
    variant = 'secondary',
    onRefused,
    icon,
    className,
}: SplitButtonProps): ReactNode {
    const ids = useId();
    const group = useRef<HTMLDivElement>(null);
    const primary = useRef<HTMLButtonElement>(null);
    const arrow = useRef<HTMLButtonElement>(null);
    const menu = useRef<HTMLDivElement>(null);
    const typing = useRef<ReturnType<typeof setTimeout> | null>(null);
    const [held, setHeld] = useState<SplitButtonState>(() => createSplitButton(PRIMARY_ID, [], null));
    const [pos, setPos] = useState<{ readonly x: number; readonly y: number } | null>(null);

    // The core's state with this render's actions and reason: the open/active/typed/focus it holds, the items as given.
    const fresh = createSplitButton(PRIMARY_ID, actions.map(a => ({ id: a.id, label: a.label, disabledReason: a.disabledReason ?? null })), disabledReason);
    const active = held.active !== null && held.active < fresh.items.length ? held.active : held.open && fresh.items.length > 0 ? 0 : null;
    const state: SplitButtonState = { ...fresh, open: held.open && hasMenu(fresh), active, typed: held.typed, focus: held.focus };

    const answer = (next: SplitButtonState, said: SplitButtonAnswer): void => {
        setHeld(next);
        if (said.kind === 'primary') onPress();
        else if (said.kind === 'refused') onRefused?.(said.reason);
        else if (said.kind === 'item') actions.find(a => a.id === said.id)?.onSelect();
    };

    // Focus where the core says: back to the arrow (Escape, a press outside) or the primary (an item chosen), once.
    useEffect(() => {
        if (state.focus === null) return;
        (state.focus === 'arrow' ? arrow : primary).current?.focus();
        setHeld(s => focusMoved(s));
    }, [state.focus]);

    // The active item holds the focus while the menu is open.
    useEffect(() => {
        if (!state.open || state.active === null) return;
        menu.current?.querySelectorAll<HTMLElement>('[role="menuitem"]')[state.active]?.focus();
    }, [state.open, state.active]);

    // Below the button, its right edge on the button's, kept inside the viewport (above when there is no room below).
    useLayoutEffect(() => {
        if (!state.open) {
            setPos(null);
            return;
        }
        const box = group.current?.getBoundingClientRect();
        const el = menu.current;
        if (box === undefined) return;
        const w = el?.offsetWidth ?? 0;
        const h = el?.offsetHeight ?? 0;
        const below = box.bottom + 4;
        const y = below + h > window.innerHeight && box.top - 4 - h >= 0 ? box.top - 4 - h : below;
        setPos({ x: Math.max(0, Math.min(box.right - w, window.innerWidth - w)), y: Math.max(0, y) });
    }, [state.open, actions.length]);

    // A press outside the button and its menu closes it, the focus back on the arrow.
    useEffect(() => {
        if (!state.open) return;
        const outside = (e: MouseEvent) => {
            const t = e.target as Node;
            if (!group.current?.contains(t) && !menu.current?.contains(t)) setHeld(s => closeSplitButton(s));
        };
        document.addEventListener('mousedown', outside);
        return () => document.removeEventListener('mousedown', outside);
    }, [state.open]);

    useEffect(() => () => {
        if (typing.current !== null) clearTimeout(typing.current);
    }, []);

    const onKey = (e: KeyboardEvent<HTMLElement>, fromArrow: boolean): void => {
        if (KEYS.has(e.key)) {
            // On the closed arrow, Enter and Space are its click; only the arrows open it from the keys.
            if (fromArrow && !state.open && (e.key === 'Enter' || e.key === ' ' || e.key === 'Tab' || e.key === 'Escape')) return;
            if (e.key !== 'Tab') e.preventDefault();
            const [next, said] = pressKey(state, e.key as SplitButtonKey);
            answer(next, said);
            return;
        }
        if (state.open && e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
            e.preventDefault();
            setHeld(typeAhead(state, e.key));
            if (typing.current !== null) clearTimeout(typing.current);
            typing.current = setTimeout(() => setHeld(s => clearTyped(s)), TYPE_AHEAD_PAUSE_MS);
        }
    };

    const refused = disabledReason !== null && disabledReason !== '';
    const reasonId = `${ids}-reason`;
    const menuId = `${ids}-menu`;

    return (
        <div ref={group} className={cx('cms-split', `cms-split--${variant}`, hasMenu(state) && 'has-menu', className)}>
            <button
                ref={primary}
                type="button"
                className={cx('cms-button', `cms-button--${variant}`, 'cms-split__primary', busy && 'is-busy', refused && 'is-refused')}
                disabled={busy}
                aria-busy={busy || undefined}
                aria-disabled={refused || undefined}
                aria-describedby={refused ? reasonId : undefined}
                title={refused ? disabledReason : undefined}
                onClick={() => answer(...pressPrimary(state))}
            >
                {busy ? <Glyph name="spinner" /> : icon}
                <span className="cms-button__label">{busy && busyLabel !== undefined ? busyLabel : label}</span>
                {refused ? <span id={reasonId} className="cms-visually-hidden">{disabledReason}</span> : null}
            </button>
            {hasMenu(state) ? (
                <button
                    ref={arrow}
                    type="button"
                    className={cx('cms-button', `cms-button--${variant}`, 'cms-split__arrow')}
                    aria-label={moreLabel}
                    title={moreLabel}
                    aria-haspopup="menu"
                    aria-expanded={state.open}
                    aria-controls={state.open ? menuId : undefined}
                    onClick={() => setHeld(toggleMenu(state))}
                    onKeyDown={e => onKey(e, true)}
                >
                    <span className="cms-split__caret" aria-hidden="true">{'▾'}</span>
                </button>
            ) : null}
            {state.open
                ? createPortal(
                      <div
                          ref={menu}
                          id={menuId}
                          className="cms-menu"
                          role="menu"
                          aria-label={menuLabel ?? moreLabel}
                          style={{ left: pos?.x ?? 0, top: pos?.y ?? 0, visibility: pos === null ? 'hidden' : undefined }}
                          onKeyDown={e => onKey(e, false)}
                          onContextMenu={e => e.preventDefault()}
                      >
                          {state.items.map((item, i) => {
                              const reason = item.disabledReason ?? '';
                              const off = reason !== '';
                              return (
                                  <div
                                      key={item.id}
                                      role="menuitem"
                                      tabIndex={i === state.active ? 0 : -1}
                                      aria-disabled={off || undefined}
                                      aria-describedby={off ? `${ids}-item-${i}` : undefined}
                                      title={off ? reason : undefined}
                                      className={cx('cms-menu__item', off && 'is-refused')}
                                      onClick={() => answer(...chooseItem(state, item.id))}
                                  >
                                      <span className="cms-menu__text">
                                          <span className="cms-menu__label">{item.label}</span>
                                          {off ? <span id={`${ids}-item-${i}`} className="cms-menu__refusal">{reason}</span> : null}
                                      </span>
                                  </div>
                              );
                          })}
                      </div>,
                      document.body,
                  )
                : null}
        </div>
    );
}
