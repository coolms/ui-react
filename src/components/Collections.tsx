import { Fragment, useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import type { Offer } from '../server/capability.js';
import { EmptyState, ErrorBanner, Loading } from './Status.js';
import { cx, Glyph } from './internal.js';
import { PULL_AT, usePullState } from './pull.js';

export interface ListRow {
    readonly id: string;
    readonly primary: ReactNode;
    readonly secondary?: ReactNode;
    /** Leading visual: an Avatar, an icon. */
    readonly lead?: ReactNode;
    /** Trailing text: a date, a size. */
    readonly meta?: ReactNode;
    /** Not read yet: the title in semibold. */
    readonly unread?: boolean;
    /** A count under the meta (unread messages in a conversation). */
    readonly count?: number;
}

export interface ListProps {
    /** What the rows are, for a screen reader ("Messages"). */
    readonly label: string;
    /** null while the first read runs. */
    readonly rows: readonly ListRow[] | null;
    /** The read failed: why, in the person's words. Wins over rows. */
    readonly error?: ReactNode;
    readonly onRetry?: () => void;
    readonly loadingText?: ReactNode;
    readonly emptyTitle?: ReactNode;
    readonly emptyHint?: ReactNode;
    /** The empty list's icon, a name from the icon list, drawn above its title. */
    readonly emptyIcon?: string;
    readonly selected?: string | null;
    /** A press opens the row. */
    readonly onOpen?: (id: string) => void;
    /** Right-click or the context-menu key on a row: the page opens its ContextMenu at the point. */
    readonly onRowMenu?: (id: string, at: { x: number; y: number }) => void;
}

/**
 * Rows of objects, each opened by a press; a row's other actions in its menu (contract component `list`: loading,
 * empty, populated, selected, error, pulled). Up and Down move between rows; Enter opens one. Every row has one anatomy:
 * a leading icon or avatar, a title (semibold while unread), a secondary line, the meta with a count under it; rows sit
 * on one surface, never cards. Inside a screen that takes a pull, the list draws it at its top (pulled).
 */
export function List({ label, rows, error, onRetry, loadingText = 'Loading', emptyTitle = 'Nothing here yet', emptyHint, emptyIcon, selected, onOpen, onRowMenu }: ListProps): ReactNode {
    const refs = useRef<Array<HTMLLIElement | null>>([]);
    const pull = usePullState();
    if (error != null) return <ErrorBanner message={error} onRetry={onRetry} />;
    if (rows === null) return <Loading what={loadingText} layout="block" />;
    if (rows.length === 0) return <EmptyState title={emptyTitle} hint={emptyHint} {...(emptyIcon === undefined ? {} : { icon: emptyIcon })} />;

    const onKey = (e: KeyboardEvent<HTMLLIElement>, i: number, id: string) => {
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault();
            refs.current[Math.min(rows.length - 1, Math.max(0, i + (e.key === 'ArrowDown' ? 1 : -1)))]?.focus();
        } else if (e.key === 'Enter') {
            onOpen?.(id);
        } else if ((e.key === 'ContextMenu' || (e.shiftKey && e.key === 'F10')) && onRowMenu) {
            e.preventDefault();
            const r = e.currentTarget.getBoundingClientRect();
            onRowMenu(id, { x: r.left + 16, y: r.bottom });
        }
    };

    return (
        <>
        {pull !== null && (pull.distance > 0 || pull.refreshing) ? (
            <div className="cms-list__pull" role="status" style={{ height: pull.refreshing ? undefined : pull.distance }} data-ready={pull.distance >= PULL_AT ? '' : undefined}>
                {pull.refreshing ? <Glyph name="spinner" /> : null}
                {pull.text != null ? <span className="cms-list__pull-text">{pull.text}</span> : null}
            </div>
        ) : null}
        <ul className="cms-list" role="listbox" aria-label={label}>
            {rows.map((row, i) => {
                const on = row.id === selected;
                return (
                    <li
                        key={row.id}
                        ref={el => {
                            refs.current[i] = el;
                        }}
                        role="option"
                        aria-selected={on}
                        tabIndex={on || (selected == null && i === 0) ? 0 : -1}
                        className={cx('cms-list__row', on && 'is-selected')}
                        onClick={() => onOpen?.(row.id)}
                        onKeyDown={e => onKey(e, i, row.id)}
                        onContextMenu={onRowMenu ? e => {
                            e.preventDefault();
                            onRowMenu(row.id, { x: e.clientX, y: e.clientY });
                        } : undefined}
                    >
                        {row.lead != null ? <span className="cms-list__lead">{row.lead}</span> : null}
                        <span className="cms-list__text">
                            <span className={cx('cms-list__primary', row.unread === true && 'is-unread')}>{row.primary}</span>
                            {row.secondary != null ? <span className="cms-list__secondary">{row.secondary}</span> : null}
                        </span>
                        {row.meta != null || row.count !== undefined ? (
                            <span className="cms-list__end">
                                {row.meta != null ? <span className="cms-list__meta">{row.meta}</span> : null}
                                {row.count !== undefined && row.count > 0 ? <span className="cms-badge cms-list__count">{row.count}</span> : null}
                            </span>
                        ) : null}
                    </li>
                );
            })}
        </ul>
        </>
    );
}

export interface MenuItem {
    readonly id: string;
    readonly label: ReactNode;
    /** The server's answer for this action on this subject, read with offerFor (R3). Not offered = not drawn. */
    readonly offer: Offer;
    /** Destroys or cannot be undone. */
    readonly danger?: boolean;
    /** Given, the item is one choice of a single choice: the current one (marked) or not. Not given, a plain item. */
    readonly checked?: boolean;
    /** The group it is in: the items of one group, beside each other, are drawn under its name, apart from the rest. */
    readonly group?: string;
    readonly onSelect: () => void;
}

export interface ContextMenuProps {
    /** Where it opens; null = closed. */
    readonly at: { readonly x: number; readonly y: number } | null;
    /** Exactly the action bar's items for the selection -- the page passes the same list to both. */
    readonly items: readonly MenuItem[];
    readonly onClose: () => void;
    readonly label?: string;
    /**
     * The item focused as it opens: the current choice (the first item without one), the first, or the last (a menu
     * button opened with Up).
     */
    readonly focus?: 'current' | 'first' | 'last';
    /**
     * Which corner of the menu stands at `at`: its top left (the default, a right-click or a menu below its button), or
     * its bottom right (a menu opened upwards from a button at the bottom right, such as a floating one).
     */
    readonly corner?: 'top-left' | 'bottom-right';
}

/**
 * The selected object's actions (contract component `context-menu`: open, item-danger, item-locked, item-refused,
 * item-disabled). An item the server withheld is not drawn; a locked one carries its lock; a refused or disabled one
 * stays in the menu, reached by the arrow keys, aria-disabled, with the server's reason as its description: under its
 * label, on a line of its own, or once at the top of the menu when every refused item (two or more) gives the same one; choosing it does nothing and the menu stays open. Escape, a press outside, or a choice closes it, and focus goes back where it was.
 * Items with `checked` are a single choice: each a menuitemradio, the current one with a check mark.
 * Items of one `group` are a group named by it, under its name and a line.
 */
export function ContextMenu({ at, items, onClose, label = 'Actions', focus = 'current', corner = 'top-left' }: ContextMenuProps): ReactNode {
    const menu = useRef<HTMLDivElement>(null);
    const returnTo = useRef<Element | null>(null);
    const reasons = useId();
    const [pos, setPos] = useState(at);
    const shown = items.filter(i => i.offer.offered);

    useLayoutEffect(() => {
        if (!at) return;
        // Kept inside the viewport: a menu opened near the right or bottom edge opens towards the middle.
        const el = menu.current;
        const w = el?.offsetWidth ?? 0;
        const h = el?.offsetHeight ?? 0;
        const x = corner === 'bottom-right' ? at.x - w : at.x;
        const y = corner === 'bottom-right' ? at.y - h : at.y;
        setPos({ x: Math.max(0, Math.min(x, window.innerWidth - w)), y: Math.max(0, Math.min(y, window.innerHeight - h)) });
    }, [at, corner]);

    useEffect(() => {
        if (!at) return;
        returnTo.current = document.activeElement;
        const enabled = Array.from(menu.current?.querySelectorAll<HTMLElement>('[role^="menuitem"]:not([aria-disabled="true"])') ?? []);
        const current = focus === 'current' ? enabled.find(i => i.getAttribute('aria-checked') === 'true') : undefined;
        (focus === 'last' ? enabled[enabled.length - 1] : current ?? enabled[0])?.focus();
        const outside = (e: MouseEvent) => {
            if (!menu.current?.contains(e.target as Node)) onClose();
        };
        document.addEventListener('mousedown', outside);
        return () => {
            document.removeEventListener('mousedown', outside);
            (returnTo.current as HTMLElement | null)?.focus?.();
        };
    }, [at, onClose, focus]);

    if (!at || shown.length === 0) return null;

    const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
        const all = Array.from(menu.current?.querySelectorAll<HTMLElement>('[role^="menuitem"]') ?? []);
        const i = all.indexOf(document.activeElement as HTMLElement);
        if (e.key === 'Escape' || e.key === 'Tab') {
            e.preventDefault();
            onClose();
        } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault();
            const step = e.key === 'ArrowDown' ? 1 : -1;
            all[(i + step + all.length) % all.length]?.focus();
        }
    };

    // A reason shared by every refused item, two or more of them, is said once at the top of the menu and the items are
    // only dimmed; reasons that differ, or a lone one, stand under their own item's label.
    const refusals = shown.flatMap(i => (i.offer.refusal === undefined ? [] : [i.offer.refusal]));
    const shared = refusals.length > 1 && refusals.every(r => r === refusals[0]) ? refusals[0] : undefined;
    const sharedId = `${reasons}-shared`;

    const draw = (item: MenuItem) => {
        const refused = item.offer.refusal !== undefined;
        const describedBy = !refused ? undefined : shared !== undefined ? sharedId : `${reasons}-${item.id}`;
        return (
            <div
                key={item.id}
                role={item.checked === undefined ? 'menuitem' : 'menuitemradio'}
                aria-checked={item.checked}
                tabIndex={-1}
                aria-disabled={refused || undefined}
                aria-describedby={describedBy}
                title={refused ? item.offer.refusal : undefined}
                className={cx('cms-menu__item', item.danger && 'is-danger', item.offer.locked && 'is-locked', refused && 'is-refused')}
                onClick={() => {
                    if (refused) return;
                    onClose();
                    item.onSelect();
                }}
                onKeyDown={e => {
                    if ((e.key === 'Enter' || e.key === ' ') && !refused) {
                        e.preventDefault();
                        onClose();
                        item.onSelect();
                    }
                }}
            >
                {item.checked !== undefined ? <span className="cms-menu__check">{item.checked ? <Glyph name="check" /> : null}</span> : null}
                {item.offer.locked ? <Glyph name="lock" /> : null}
                {/* The label keeps one line; an item's own reason goes on the line below it. */}
                <span className="cms-menu__text">
                    <span className="cms-menu__label"><span className="cms-menu__label-text">{item.label}</span></span>
                    {refused && shared === undefined ? <span id={`${reasons}-${item.id}`} className="cms-menu__refusal">{item.offer.refusal}</span> : null}
                </span>
            </div>
        );
    };
    // The items in their order, each run of one group together.
    const runs: { readonly group: string | undefined; readonly items: MenuItem[] }[] = [];
    for (const item of shown) {
        const last = runs[runs.length - 1];
        if (last !== undefined && last.group === item.group) last.items.push(item);
        else runs.push({ group: item.group, items: [item] });
    }

    return createPortal(
        <div
            ref={menu}
            className="cms-menu"
            role="menu"
            aria-label={label}
            style={{ left: (pos ?? at).x, top: (pos ?? at).y }}
            onKeyDown={onKey}
            onContextMenu={e => e.preventDefault()}
        >
            {shared === undefined ? null : <div id={sharedId} className="cms-menu__reason">{shared}</div>}
            {runs.map((run, i) => (
                <Fragment key={i}>
                    {i > 0 ? <div className="cms-menu__separator" role="separator" /> : null}
                    {run.group === undefined ? run.items.map(draw) : (
                        <div role="group" aria-label={run.group}>
                            <div className="cms-menu__group" aria-hidden="true">{run.group}</div>
                            {run.items.map(draw)}
                        </div>
                    )}
                </Fragment>
            ))}
        </div>,
        document.body,
    );
}
