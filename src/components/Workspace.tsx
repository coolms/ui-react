import { canSend as offersSend, COMPOSER_MAX_ROWS, composerKey, composerRows } from '@coolms/ui-client';
import { useId, useLayoutEffect, useRef, useState, type CSSProperties, type FormEvent, type ReactNode, type Ref } from 'react';
import { Icon, type IconName } from './Icon.js';
import { Splitter, readSplitterWidth } from './Splitter.js';
import { cx, withDefaults } from './internal.js';
import { Avatar } from './Structure.js';

export interface BadgeProps {
    readonly count: number;
    /** What the number counts, for a screen reader ("12 unread"). */
    readonly label: string;
    /** Over this, the badge reads "max+". */
    readonly max?: number;
}

/** A count on the accent: unread messages, chats waiting. Nothing is drawn for zero. */
export function Badge({ count, label, max = 99 }: BadgeProps): ReactNode {
    if (count <= 0) return null;
    return (
        <span className="cms-badge">
            <span aria-hidden="true">{count > max ? `${max}+` : count}</span>
            <span className="cms-visually-hidden">{label}</span>
        </span>
    );
}

export interface RailItem {
    readonly id: string;
    readonly label: string;
    readonly icon: IconName;
    readonly href: string;
    readonly badge?: { readonly count: number; readonly label: string };
}

export interface AppShellProps {
    /** The product's name, beside the brand mark ("CoolMS Workspace"). */
    readonly product: ReactNode;
    /** The brand mark at the top of the rail: one letter, or an image. */
    readonly mark: ReactNode;
    readonly rail: readonly RailItem[];
    readonly active: string;
    /** Called instead of following the link, when given (a client-side router). */
    readonly onNavigate?: (id: string) => void;
    /** The server the page is signed in to, as a control that switches servers. */
    readonly server?: ReactNode;
    /** The global search field. */
    readonly search?: ReactNode;
    /** Notifications and the account, at the right of the top bar. */
    readonly account?: ReactNode;
    readonly children: ReactNode;
    /** The rail's name for assistive technology, in the app's language ("Sections"). */
    readonly railLabel?: string;
}

/**
 * The Workspace's frame: a dark rail of sections, each an icon over its name with its count, and a light top bar with
 * the server, the search and the account. The open section is marked for assistive technology as the current page.
 */
export function AppShell({ product, mark, rail, active, onNavigate, server, search, account, children, railLabel = 'Sections' }: AppShellProps): ReactNode {
    return (
        <div className="cms-shell">
            <nav className="cms-shell__rail" aria-label={railLabel}>
                <span className="cms-shell__mark" aria-hidden="true">{mark}</span>
                <ul className="cms-shell__items">
                    {rail.map(item => {
                        const on = item.id === active;
                        return (
                            <li key={item.id}>
                                <a
                                    href={item.href}
                                    className={cx('cms-shell__item', on && 'is-active')}
                                    aria-current={on ? 'page' : undefined}
                                    title={item.label}
                                    onClick={e => {
                                        if (onNavigate) {
                                            e.preventDefault();
                                            onNavigate(item.id);
                                        }
                                    }}
                                >
                                    <span className="cms-shell__icon">
                                        <Icon name={item.icon} size={22} />
                                        {item.badge ? <Badge count={item.badge.count} label={item.badge.label} /> : null}
                                    </span>
                                    <span className="cms-shell__label">{item.label}</span>
                                </a>
                            </li>
                        );
                    })}
                </ul>
            </nav>
            <header className="cms-shell__top">
                <span className="cms-shell__product">{product}</span>
                {server != null ? <div className="cms-shell__server">{server}</div> : null}
                {search != null ? <div className="cms-shell__search">{search}</div> : null}
                {account != null ? <div className="cms-shell__account">{account}</div> : null}
            </header>
            <main className="cms-shell__main">{children}</main>
        </div>
    );
}

export interface SearchFieldProps {
    readonly label: string;
    readonly placeholder?: string;
    readonly value: string;
    readonly onChange: (value: string) => void;
    readonly onSearch?: (value: string) => void;
}

/** A search field with its icon; the label is for assistive technology, the placeholder shows what can be found. */
export function SearchField({ label, placeholder, value, onChange, onSearch }: SearchFieldProps): ReactNode {
    return (
        <form
            role="search"
            className="cms-search"
            onSubmit={e => {
                e.preventDefault();
                onSearch?.(value);
            }}
        >
            <Icon name="search" size={18} />
            <input
                className="cms-search__input"
                type="search"
                aria-label={label}
                placeholder={placeholder}
                value={value}
                onChange={e => onChange(e.target.value)}
            />
        </form>
    );
}

export interface Pane {
    /** What the pane holds, for assistive technology ("Folders", "Messages", "Message"). */
    readonly label: string;
    readonly content: ReactNode;
}

/** A pane the person may make wider or narrower, in px: where it is, its limits, its default, and its splitter's name. */
export interface PaneSize {
    readonly width: number;
    readonly min: number;
    readonly max: number;
    /** The width a double-click on its splitter puts it back to. */
    readonly reset: number;
    /** The splitter's name, in the app's language ("Resize folders"). */
    readonly label: string;
}

export interface SplitPanesProps {
    /** Two panes (a list and what is open) or three (navigation, a list, what is open). */
    readonly panes: readonly [Pane, Pane] | readonly [Pane, Pane, Pane];
    /**
     * The pane the person is in, by its index: where the selection has got to (the folders, a list, a message). At
     * phone width only this pane shows; at tablet width it and the one before it. The last pane by default.
     */
    readonly active?: number;
    /**
     * Where Back goes from the active pane: the address of the pane before it, so the browser's own Back agrees. Shown
     * only where that pane is hidden (phone, or tablet with three panes and the last one active).
     */
    readonly back?: { readonly label: string; readonly href: string };
    /**
     * Sizes for the panes before the last, by index: each one given draws a splitter after its pane where every pane
     * shows (the desktop grid). The caller keeps the widths (or the device does, with `storageKey`); the last pane takes
     * the rest.
     */
    readonly sizes?: readonly (PaneSize | undefined)[];
    /** The last pane's least width while splitters move and the window narrows (360 by default). */
    readonly lastMin?: number;
    /**
     * A splitter moved pane `index` to `width`: while it is dragged (`done` false), and once more when the drag or the
     * key ends (`done` true), which is when a width is worth keeping.
     */
    readonly onResize?: (index: number, width: number, done: boolean) => void;
    /**
     * Where the widths are remembered on this device (the screen, such as "mail"): each splitter keeps its own under
     * `${storageKey}:${index}`, and the panes open at the widths remembered there. Without one, the caller keeps them.
     */
    readonly storageKey?: string;
}

/**
 * The widths the panes take in `room` px: each as wanted within its limits; when the last pane would be under its
 * least width, the pane nearest it gives way first, down to its own least, then the one before.
 */
export function fitPanes(wanted: readonly PaneSize[], room: number, lastMin: number): number[] {
    const widths = wanted.map((one) => Math.min(Math.max(one.width, one.min), one.max));
    let over = widths.reduce((sum, w) => sum + w, 0) + lastMin - room;
    for (let i = widths.length - 1; i >= 0 && over > 0; i -= 1) {
        const give = Math.min(over, widths[i]! - wanted[i]!.min);
        widths[i] = widths[i]! - give;
        over -= give;
    }
    return widths;
}

/**
 * Two or three panes side by side (contract `split-panes`), showing fewer as the window narrows. With `sizes`, the
 * panes before the last are resizable where all of them show (contract `pane splitter`): each has the kit's one
 * Splitter after it, within the pane's limits and never leaving the last pane under `lastMin`. The last pane is never
 * narrower than `lastMin`; as the window narrows the pane nearest it gives way first. With `storageKey` the widths are
 * remembered on the device; the caller still hears each move through `onResize`.
 */
export function SplitPanes({ panes, active, back, sizes, lastMin = 360, onResize, storageKey }: SplitPanesProps): ReactNode {
    const at = Math.min(Math.max(active ?? panes.length - 1, 0), panes.length - 1);
    const grid = useRef<HTMLDivElement>(null);
    const [room, setRoom] = useState(0);
    const given = (sizes ?? []).slice(0, panes.length - 1);
    // The widths remembered on this device, read as the panes are first drawn so they do not jump.
    const [kept, setKept] = useState<readonly (number | undefined)[]>(() =>
        storageKey === undefined ? [] : given.map((_, i) => readSplitterWidth(`${storageKey}:${String(i)}`) ?? undefined));
    const [resizing, setResizing] = useState(false);
    const sized = given.map((one, i) => (one !== undefined && kept[i] !== undefined ? { ...one, width: kept[i] } : one));
    const resizable = sized.length === panes.length - 1 && sized.every((one): one is PaneSize => one !== undefined);
    useLayoutEffect(() => {
        const el = grid.current;
        if (el === null || !resizable) return undefined;
        const measure = () => setRoom(el.clientWidth);
        measure();
        if (typeof ResizeObserver === 'undefined') return undefined;
        const watch = new ResizeObserver(measure);
        watch.observe(el);
        return () => watch.disconnect();
    }, [resizable]);
    const shown = resizable ? fitPanes(sized as PaneSize[], room > 0 ? room : Number.POSITIVE_INFINITY, lastMin) : [];
    const style = resizable
        ? (Object.fromEntries(shown.flatMap((w, i) => [
            [`--split-pane-${String(i)}`, `${String(w)}px`],
            [`--split-pane-end-${String(i)}`, `${String(shown.slice(0, i + 1).reduce((sum, x) => sum + x, 0))}px`],
        ])) as CSSProperties)
        : undefined;
    return (
        <div
            ref={grid}
            className={cx('cms-panes', panes.length === 3 ? 'cms-panes--three' : 'cms-panes--two', resizable && 'cms-panes--sized', resizing && 'is-resizing')}
            data-active={at}
            style={style}
        >
            {panes.map((p, i) => (
                <section key={p.label} className="cms-panes__pane" aria-label={p.label} data-offset={at - i}>
                    {i === at && back ? (
                        <a className="cms-panes__back" href={back.href}>
                            <Icon name="chevron-left" size={18} />
                            {back.label}
                        </a>
                    ) : null}
                    {p.content}
                </section>
            ))}
            {resizable
                ? (sized as PaneSize[]).map((size, i) => {
                    // The most this pane may take: its own limit, and what leaves the others and the last pane theirs.
                    const others = shown.reduce((sum, w, j) => (j === i ? sum : sum + w), 0);
                    const most = Math.max(size.min, Math.min(size.max, room > 0 ? room - others - lastMin : size.max));
                    return (
                        <Splitter
                            key={size.label}
                            {...(storageKey === undefined ? {} : { storageKey: `${storageKey}:${String(i)}` })}
                            value={shown[i]!}
                            default={size.reset}
                            min={size.min}
                            max={most}
                            label={size.label}
                            className="cms-panes__splitter"
                            style={{ '--split-at': `var(--split-pane-end-${String(i)})` } as CSSProperties}
                            onChange={(width, done) => {
                                if (storageKey !== undefined) {
                                    setKept(was => {
                                        const next = [...was];
                                        next[i] = width;
                                        return next;
                                    });
                                }
                                setResizing(!done);
                                onResize?.(i, width, done);
                            }}
                        />
                    );
                })
                : null}
        </div>
    );
}

export interface MailRowProps {
    readonly from: string;
    /**
     * `from` is the host's words for no one ("No recipient yet" on a draft, "No sender"): the avatar is a neutral person
     * icon, never initials of those words.
     */
    readonly fromPlaceholder?: boolean;
    readonly subject: string;
    readonly preview: string;
    /** When it arrived, as the reader reads it ("09:42", "Yesterday"). */
    readonly time: string;
    readonly unread?: boolean;
    readonly hasAttachment?: boolean;
    readonly selected?: boolean;
    readonly onOpen: () => void;
    /**
     * The row's checkbox, in the avatar's place (contract list, part avatar checkbox); with none, the avatar alone (a
     * row the host does not let be checked). `label` is its accessible name, in the host's
     * words: "Select: {sender}, {subject}". `onCheck` is called for a click, a tap and Space alike, with Shift and with
     * Ctrl/Cmd (`toggle`), and the row is never opened by it. `pending`: the check is on its way, the box busy and not
     * pressable; `disabled`: it cannot be checked now.
     */
    readonly check?: {
        readonly checked: boolean;
        readonly onCheck: (e: { readonly shift: boolean; readonly toggle: boolean }) => void;
        readonly label: string;
        readonly pending?: boolean;
        readonly disabled?: boolean;
    };
    /** Something in the list is checked: every row shows its checkbox, until nothing is. */
    readonly selecting?: boolean;
    /** Its words for assistive technology, in the app's language; each left out is English. */
    readonly labels?: Partial<MailRowLabels>;
}

export interface MailRowLabels {
    readonly attachment: string;
    readonly unread: string;
}

export const MAIL_ROW_LABELS: MailRowLabels = { attachment: 'Has an attachment', unread: 'Unread' };

/**
 * One message in a mailbox's list: who, what, the start of it, when; unread in bold with its dot. Three lines at every
 * width: the sender and the time, the subject, the preview. The row (`cms-mail-row`, carrying is-unread and
 * is-selected) holds the open button (`cms-mail-row__open`, aria-current when selected) and, with `check`, the
 * checkbox in the avatar's place (`cms-mail-row__check`): shown as the checkbox while `selecting` (something is
 * selected), while checked, on keyboard focus within the row, and under a fine pointer's hover; the avatar otherwise,
 * so a touch screen with nothing selected shows every avatar. The avatar's top is on the sender line's top.
 */
export function MailRow({ from, fromPlaceholder = false, subject, preview, time, unread, hasAttachment, selected, onOpen, check, selecting, labels }: MailRowProps): ReactNode {
    const l = withDefaults(MAIL_ROW_LABELS, labels);
    const avatar = <Avatar name={from} size={40} placeholder={fromPlaceholder} />;
    return (
        <div className={cx('cms-mail-row', unread && 'is-unread', selected && 'is-selected', selecting && 'is-selecting', check?.checked && 'is-checked')}>
            {check !== undefined ? (
                <span className="cms-mail-row__lead">
                    {avatar}
                    <input
                        type="checkbox"
                        className="cms-mail-row__check"
                        checked={check.checked}
                        disabled={check.disabled}
                        aria-disabled={check.pending ? 'true' : undefined}
                        aria-busy={check.pending ? 'true' : undefined}
                        aria-label={check.label}
                        onChange={() => undefined}
                        onClick={(e) => {
                            e.stopPropagation();
                            if (check.pending) {
                                e.preventDefault();
                                return;
                            }
                            check.onCheck({ shift: e.shiftKey, toggle: e.ctrlKey || e.metaKey });
                        }}
                    />
                </span>
            ) : null}
            <button
                type="button"
                className="cms-mail-row__open"
                aria-current={selected ? 'true' : undefined}
                onClick={onOpen}
            >
                {check === undefined ? avatar : null}
                <span className="cms-mail-row__body">
                    <span className="cms-mail-row__line">
                        <span className="cms-mail-row__from">{from}</span>
                        {hasAttachment ? <Icon name="paperclip" size={16} label={l.attachment} /> : null}
                        <span className="cms-mail-row__time">{time}</span>
                    </span>
                    <span className="cms-mail-row__line">
                        <span className="cms-mail-row__subject">{subject}</span>
                        {unread ? <span className="cms-mail-row__dot" role="img" aria-label={l.unread} /> : null}
                    </span>
                    <span className="cms-mail-row__preview">{preview}</span>
                </span>
            </button>
        </div>
    );
}

export interface ChatBubbleProps {
    /** Received from someone else, or sent by this account. */
    readonly direction: 'in' | 'out';
    readonly children: ReactNode;
    readonly time: string;
    /** For a sent message: whether the other side has read it. */
    readonly read?: boolean;
    /** What a read message says beside its time, in the app's language ("Read"). */
    readonly readLabel?: string;
}

/** One chat message; the corner nearest its sender is the tail. */
export function ChatBubble({ direction, children, time, read, readLabel = 'Read' }: ChatBubbleProps): ReactNode {
    return (
        <div className={cx('cms-bubble', `cms-bubble--${direction}`)}>
            <div className="cms-bubble__text">{children}</div>
            <div className="cms-bubble__meta">
                {time}
                {direction === 'out' && read ? <> · {readLabel}</> : null}
            </div>
        </div>
    );
}

export interface ComposerProps {
    /** What is being written and to whom ("Message Anna", "Quick reply to Anna Kowalska"). */
    readonly label: string;
    readonly value: string;
    readonly onChange: (value: string) => void;
    readonly onSend: () => void;
    readonly onAttach?: () => void;
    readonly placeholder?: string;
    /** `chat`: one line beside its buttons; `reply`: a titled box under a message. */
    readonly variant?: 'chat' | 'reply';
    readonly sendLabel?: string;
    /** The attach button's name, in the app's language ("Attach a file"). */
    readonly attachLabel?: string;
    /**
     * The composer's own controls (an attach menu): a quick reply's at the start of its last row, before Send; a chat
     * composer's before its field. With `onAttach` as well, both are drawn: these first, then the attach button.
     */
    readonly leading?: ReactNode;
    /**
     * Whether Send sends: by default, when the text is not empty. Given, it decides instead, as for a reply that may go
     * with files and no text, or may not go over its mailbox's limit.
     */
    readonly canSend?: boolean;
    /** Nothing can be written or sent (the placeholder says why): the field and Send are disabled. */
    readonly disabled?: boolean;
    /** Drawn inside the composer, above its field: a quoted message, the files chosen for the message. */
    readonly children?: ReactNode;
    /** The field itself, for moving the focus to it (a message newly quoted). */
    readonly inputRef?: Ref<HTMLTextAreaElement>;
    /** The caller's own class, beside the kit's. */
    readonly className?: string;
    /** The most rows a chat field grows to as text is written, before it scrolls; 5 by default. */
    readonly maxRows?: number;
    /**
     * A chat composer's Send drawn inside the field, at its end, and only while there is something to send (a phone's
     * composer): the field takes the rest of the row.
     */
    readonly sendInField?: boolean;
    /**
     * Whether Enter alone sends: by default in a chat composer, and not in a reply box. Without it Enter starts a new line
     * and Ctrl/Cmd+Enter sends.
     */
    readonly enterSends?: boolean;
    /** What Send says under the pointer, its key for one ("Send (Ctrl+Enter)"); its name stays `sendLabel`. */
    readonly sendTitle?: string;
    /**
     * A chat composer's own field in place of its text box, an editor for one; a reply box keeps its text box. The field
     * writes `value`, hears its own keys, has its own name and calls `onSend`; the composer gives it the box, grows with it
     * to `maxRows`, then scrolls it. With it `placeholder`, `inputRef` and `enterSends` say nothing. A caller whose `value`
     * is markup passes `canSend`: an empty editor's value is not an empty text.
     */
    readonly field?: ReactNode;
}

/**
 * Writing a message: the text, attaching a file, sending, by the composer core of @coolms/ui-client (the admin's
 * messages decide the same way). In a chat composer Enter and Ctrl/Cmd+Enter send and Shift or Alt with Enter starts a
 * new line; in a reply box, and with `enterSends` off, Enter is a new line and Ctrl/Cmd+Enter sends. A key while an input method is composing
 * (Chinese, Japanese, Korean...) belongs to the composition and never sends. A chat field grows with what is written,
 * by its measured height, to `maxRows`, then scrolls.
 */
export function Composer({ label, value, onChange, onSend, onAttach, placeholder, variant = 'chat', sendLabel = 'Send', attachLabel = 'Attach a file', leading, canSend, disabled = false, children, inputRef, className, maxRows = COMPOSER_MAX_ROWS, sendInField = false, enterSends = variant === 'chat', sendTitle, field: given }: ComposerProps): ReactNode {
    const id = useId();
    const own = variant === 'chat' ? given : undefined;
    const sendable = !disabled && (canSend ?? offersSend({ text: value }));
    const field = useRef<HTMLTextAreaElement | null>(null);
    const holdField = (el: HTMLTextAreaElement | null) => {
        field.current = el;
        if (typeof inputRef === 'function') inputRef(el);
        else if (inputRef) (inputRef as { current: HTMLTextAreaElement | null }).current = el;
    };
    // A chat field grows with what is written: measured at one row, then given the rows the core answers.
    useLayoutEffect(() => {
        const el = field.current;
        if (el === null || variant !== 'chat') return;
        el.rows = 1;
        const style = getComputedStyle(el);
        const fontSize = parseFloat(style.fontSize) || 16;
        const lineHeight = parseFloat(style.lineHeight) || fontSize * 1.2;
        const padding = (parseFloat(style.paddingTop) || 0) + (parseFloat(style.paddingBottom) || 0);
        const { rows, scrolls } = composerRows({ contentHeight: el.scrollHeight, lineHeight, padding, max: maxRows });
        el.rows = rows;
        el.style.overflowY = scrolls ? 'auto' : 'hidden';
    }, [value, variant, maxRows]);
    const submit = (e: FormEvent) => {
        e.preventDefault();
        if (sendable) onSend();
    };
    const attach = onAttach ? (
        <button type="button" className="cms-icon-button cms-composer__attach" aria-label={attachLabel} onClick={onAttach}>
            <Icon name="paperclip" />
        </button>
    ) : null;
    const input = own !== undefined ? (
        <div className="cms-composer__input cms-composer__input--own" style={{ maxHeight: `calc(${String(maxRows)}lh + 2 * var(--cms-space-3))` }}>{own}</div>
    ) : (
        <textarea
            ref={holdField}
            id={id}
            className="cms-composer__input"
            rows={variant === 'reply' ? 3 : 1}
            placeholder={placeholder}
            value={value}
            disabled={disabled}
            onChange={e => onChange(e.target.value)}
            onKeyDown={e => {
                // keyCode 229: the composing key, on browsers that do not set isComposing.
                const action = composerKey(
                    { key: e.key, shift: e.shiftKey, mod: e.ctrlKey || e.metaKey, alt: e.altKey, isComposing: e.nativeEvent.isComposing || e.keyCode === 229 },
                    enterSends,
                );
                if (action !== 'send') return;
                e.preventDefault();
                if (sendable) onSend();
            }}
        />
    );
    return (
        <form className={cx('cms-composer', `cms-composer--${variant}`, sendInField && variant === 'chat' && 'cms-composer--send-in-field', className)} onSubmit={submit}>
            {own !== undefined ? null : <label htmlFor={id} className={variant === 'reply' ? 'cms-composer__title' : 'cms-visually-hidden'}>{label}</label>}
            {children}
            {variant === 'chat' ? leading : null}
            {variant === 'chat' ? attach : null}
            {variant === 'chat' && sendInField ? (
                <div className="cms-composer__field">
                    {input}
                    {sendable ? (
                        <button type="submit" className="cms-composer__send-inside" aria-label={sendLabel} title={sendTitle}>
                            <Icon name="send" size={18} />
                        </button>
                    ) : null}
                </div>
            ) : input}
            {variant === 'reply' && leading !== undefined ? <div className="cms-composer__leading">{leading}</div> : null}
            {variant === 'reply' ? attach : null}
            {variant === 'chat' && sendInField ? null : variant === 'chat' ? (
                <button type="submit" className="cms-composer__send-round" aria-label={sendLabel} title={sendTitle} disabled={!sendable}>
                    <Icon name="send" />
                </button>
            ) : (
                <button type="submit" className="cms-button cms-button--chrome cms-composer__send" title={sendTitle} disabled={!sendable}>
                    {sendLabel} <Icon name="send" size={18} />
                </button>
            )}
        </form>
    );
}
