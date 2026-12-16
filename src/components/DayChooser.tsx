import { openPicker, pickerMonth, pickerOffered, pickerReduce, todayIn, type PeriodProfile, type PickerState } from '@coolms/ui-client';
import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { cx } from './internal.js';
import { Icon } from './Icon.js';
import { usePanelPlace } from './Period.js';

/** The words the day chooser shows besides its button; English unless the caller gives its own. */
export interface DayChooserWords {
    readonly previousMonth: string;
    readonly nextMonth: string;
    /** The months, January first, as the calendar heads them. */
    readonly months: readonly string[];
    /** The days of the week, Monday first. */
    readonly weekdays: readonly string[];
    /** Said while the days offered for the month shown are read. */
    readonly reading: string;
    /** Said when the month shown offers no day. */
    readonly noneOffered: string;
    /** Said when the days of the month shown could not be read: not that there are none. */
    readonly unreadable: string;
}

const ENGLISH: DayChooserWords = {
    previousMonth: 'Previous month',
    nextMonth: 'Next month',
    months: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
    weekdays: ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'],
    reading: 'Reading the days…',
    noneOffered: 'No day to choose this month.',
    unreadable: 'The days could not be read.',
};

export interface DayChooserProps {
    /** What the button does, as it says it ("Skip a date"). */
    readonly label: ReactNode;
    /**
     * The days offered in a month (YYYY-MM), as the host is told them (for a series, the server's answer): asked when the
     * calendar opens and again on every move to another month.
     */
    readonly offered: (month: string) => Promise<ReadonlySet<string>>;
    /** A day chosen: one of those offered. */
    readonly onChoose: (date: string) => void;
    /** The person's zone, for today. */
    readonly profile: PeriodProfile;
    /** The day the calendar opens on (an event's start); today in the person's zone when not given. */
    readonly opensOn?: string;
    readonly disabled?: boolean;
    readonly words?: Partial<DayChooserWords>;
    readonly now?: () => Date;
}

/**
 * One button that chooses one day from those offered, for a list of days such as the dates a repeating event skips: it
 * opens a one-month calendar with the offered days marked, and pressing one chooses it and closes. The days come from the
 * host, never from the kit; the calendar's state is the period core of @coolms/ui-client.
 */
export function DayChooser({ label, offered, onChoose, profile, opensOn, disabled, words, now = () => new Date() }: DayChooserProps): ReactNode {
    const w: DayChooserWords = { ...ENGLISH, ...words };
    const button = useRef<HTMLButtonElement>(null);
    const [open, setOpen] = useState(false);
    const close = (): void => {
        setOpen(false);
        button.current?.focus();
    };
    return (
        <>
            <button
                ref={button}
                type="button"
                className="cms-button cms-day-chooser"
                aria-haspopup="dialog"
                aria-expanded={open}
                disabled={disabled}
                onClick={() => setOpen((was) => !was)}
            >
                <Icon name="calendar" size={18} />
                <span>{label}</span>
            </button>
            {open ? (
                <DayChooserPanel
                    anchor={button}
                    label={label}
                    words={w}
                    offered={offered}
                    opensOn={opensOn ?? todayIn(profile.timeZone, now())}
                    today={todayIn(profile.timeZone, now())}
                    onChoose={(date) => {
                        onChoose(date);
                        close();
                    }}
                    onCancel={close}
                />
            ) : null}
        </>
    );
}

function DayChooserPanel({ anchor, label, words, offered, opensOn, today, onChoose, onCancel }: {
    anchor: RefObject<HTMLButtonElement | null>;
    label: ReactNode;
    words: DayChooserWords;
    offered: (month: string) => Promise<ReadonlySet<string>>;
    opensOn: string;
    today: string;
    onChoose: (date: string) => void;
    onCancel: () => void;
}): ReactNode {
    const panel = useRef<HTMLDivElement>(null);
    const grid = useRef<HTMLTableElement>(null);
    const titleId = useId();
    // No day is offered until the host says which: a month is read before any of it can be chosen.
    const [state, setState] = useState<PickerState>(() => openPicker({ start: '', end: '', allDay: true }, opensOn, new Set()));
    const [reading, setReading] = useState(true);
    // The month whose days could not be read, if the one shown: a later month that reads says nothing of it.
    const [failed, setFailed] = useState<string | null>(null);
    const [moved, setMoved] = useState(false);
    const pos = usePanelPlace(anchor, panel, [state.month, reading]);

    // The month shown asks for its days; an answer for a month no longer shown is not used.
    useEffect(() => {
        let current = true;
        setReading(true);
        setFailed(null);
        setState((was) => pickerOffered(was, new Set()));
        offered(state.month).then(
            (days) => {
                if (!current) return;
                setState((was) => pickerOffered(was, days));
                setReading(false);
            },
            () => {
                if (!current) return;
                setFailed(state.month);
                setReading(false);
            },
        );
        return () => {
            current = false;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [state.month]);

    // A day the core took (an offered one) is the one chosen.
    useEffect(() => {
        if (state.start !== '') onChoose(state.start);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [state.start]);

    useEffect(() => {
        if (moved) grid.current?.querySelector<HTMLElement>('[tabindex="0"]')?.focus();
    }, [state.focus, moved]);

    useEffect(() => {
        panel.current?.querySelector<HTMLElement>('[tabindex="0"]')?.focus();
        const outside = (event: MouseEvent): void => {
            const target = event.target as Node;
            if (panel.current !== null && !panel.current.contains(target) && !anchor.current?.contains(target)) onCancel();
        };
        document.addEventListener('mousedown', outside);
        return () => document.removeEventListener('mousedown', outside);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const send = (event: Parameters<typeof pickerReduce>[1]): void => setState((was) => pickerReduce(was, event));
    const weeks = pickerMonth(state, today);
    const month = `${words.months[parseInt(state.month.slice(5, 7), 10) - 1] ?? ''} ${state.month.slice(0, 4)}`;
    const unread = !reading && failed === state.month;
    const none = !reading && !unread && !weeks.flat().some((day) => day.inMonth && day.offered);

    const onKey = (event: KeyboardEvent<HTMLElement>): void => {
        if (event.key === 'Escape') {
            event.preventDefault();
            event.stopPropagation();
            onCancel();
        }
    };
    const onGridKey = (event: KeyboardEvent<HTMLTableElement>): void => {
        const keys = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', 'Enter', ' '];
        if (!keys.includes(event.key)) return;
        event.preventDefault();
        setMoved(true);
        send({ type: 'key', key: event.key });
    };

    return createPortal(
        <div
            ref={panel}
            className="cms-period__panel cms-day-chooser__panel"
            role="dialog"
            aria-modal="false"
            aria-labelledby={titleId}
            aria-busy={reading || undefined}
            onKeyDown={onKey}
            style={pos === 'sheet' ? undefined : { left: pos?.x ?? 0, top: pos?.y ?? 0, visibility: pos === null ? 'hidden' : undefined }}
        >
            <span className="cms-period__spoken" id={titleId}>{label}</span>
            <div className="cms-period__head">
                <button type="button" className="cms-icon-button" aria-label={words.previousMonth} onClick={() => send({ type: 'month', delta: -1 })}>
                    <Icon name="chevron-left" size={18} />
                </button>
                <p className="cms-period__month" aria-live="polite">{month}</p>
                <button type="button" className="cms-icon-button" aria-label={words.nextMonth} onClick={() => send({ type: 'month', delta: 1 })}>
                    <span className="cms-period__next"><Icon name="chevron-left" size={18} /></span>
                </button>
            </div>
            <table ref={grid} className="cms-period__grid" role="grid" aria-label={month} onKeyDown={onGridKey}>
                <thead>
                    <tr>{words.weekdays.map((day) => <th key={day} scope="col" abbr={day}>{day}</th>)}</tr>
                </thead>
                <tbody>
                    {weeks.map((week) => (
                        <tr key={week[0]!.date}>
                            {week.map((day) => (
                                <td
                                    key={day.date}
                                    role="gridcell"
                                    aria-disabled={!day.offered || undefined}
                                    aria-current={day.today ? 'date' : undefined}
                                    className={cx('cms-period__day', !day.inMonth && 'is-outside', day.today && 'is-today', day.offered ? 'is-offered' : 'is-unoffered')}
                                    tabIndex={day.focused ? 0 : -1}
                                    data-date={day.date}
                                    onClick={() => send({ type: 'day', date: day.date })}
                                >
                                    {day.day}
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
            {reading ? <p className="cms-day-chooser__note" role="status">{words.reading}</p> : null}
            {unread ? <p className="cms-day-chooser__note" role="status">{words.unreadable}</p> : null}
            {none ? <p className="cms-day-chooser__note" role="status">{words.noneOffered}</p> : null}
        </div>,
        document.body,
    );
}
