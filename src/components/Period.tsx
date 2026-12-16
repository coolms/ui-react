import {
    formatTime,
    openPicker,
    periodLabel,
    periodText,
    pickerMonth,
    pickerReduce,
    pickerResult,
    todayIn,
    type PeriodProfile,
    type PeriodValue,
    type PickerState,
} from '@coolms/ui-client';
import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { cx } from './internal.js';
import { Icon } from './Icon.js';
import { Toggle } from './Fields.js';

/** The words the period field shows; English unless the caller gives its own. */
export interface PeriodWords {
    readonly allDay: string;
    readonly start: string;
    readonly end: string;
    readonly done: string;
    readonly cancel: string;
    readonly previousMonth: string;
    readonly nextMonth: string;
    /** The twelve months, January first. */
    readonly months: readonly string[];
    /** The days of the week, Monday first, as the grid heads them. */
    readonly weekdays: readonly string[];
    /** Said when no period is chosen yet. */
    readonly empty: string;
}

const ENGLISH: PeriodWords = {
    allDay: 'All day',
    start: 'Start',
    end: 'End',
    done: 'Done',
    cancel: 'Cancel',
    previousMonth: 'Previous month',
    nextMonth: 'Next month',
    months: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
    weekdays: ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'],
    empty: 'Choose when',
};

export interface PeriodFieldProps {
    readonly label: ReactNode;
    readonly value: PeriodValue;
    readonly onChange: (value: PeriodValue) => void;
    /** The person's date format, 12 or 24 hour time and zone: dates and times are shown in these, never the device's. */
    readonly profile: PeriodProfile;
    readonly help?: ReactNode;
    readonly error?: ReactNode;
    readonly disabled?: boolean;
    readonly readOnly?: boolean;
    /** The day an empty field's picker opens on (an event's start); today in the person's zone when not given. */
    readonly opensOn?: string;
    /** Whether the period may be all day; the toggle is not offered when false. */
    readonly allDayChoice?: boolean;
    readonly words?: Partial<PeriodWords>;
    /** The instant "today" is taken at, in the person's zone. */
    readonly now?: () => Date;
    readonly name?: string;
}

/**
 * One field for when something happens: its text reads "9-11 Nov 2026" or "9 Nov, 10:00-11:00" in the person's profile
 * formats. Pressing it opens one picker: the first and last day on one calendar, the times beside them unless all day.
 * Every rule is the period core's in @coolms/ui-client; this draws it.
 */
export function PeriodField({ label, value, onChange, profile, help, error, disabled, readOnly, allDayChoice = true, words, now = () => new Date(), name, opensOn }: PeriodFieldProps): ReactNode {
    const w: PeriodWords = { ...ENGLISH, ...words };
    const id = useId();
    const [picker, setPicker] = useState<PickerState | null>(null);
    const field = useRef<HTMLButtonElement>(null);
    const text = periodText(value, profile);
    const spoken = periodLabel(value, profile);
    const close = (): void => {
        setPicker(null);
        field.current?.focus();
    };
    const choose = (chosen: PeriodValue): void => {
        onChange(chosen);
        close();
    };
    const describedBy = [error != null && `${id}-error`, help != null && `${id}-help`].filter(Boolean).join(' ') || undefined;
    return (
        <div className={cx('cms-field', 'cms-period', error != null && 'is-invalid')}>
            <span className="cms-field__label" id={`${id}-label`}>{label}</span>
            <button
                ref={field}
                id={id}
                type="button"
                className={cx('cms-input', 'cms-period__field', readOnly === true && 'is-read-only')}
                aria-labelledby={`${id}-label ${id}-value`}
                aria-haspopup="dialog"
                aria-expanded={picker !== null}
                aria-invalid={error != null || undefined}
                aria-describedby={describedBy}
                disabled={disabled}
                onClick={() => { if (readOnly !== true) setPicker(was => (was === null ? openPicker(value, opensOn ?? todayIn(profile.timeZone, now())) : null)); }}
            >
                <span aria-hidden="true">{text === '' ? w.empty : text}</span>
                <span className="cms-period__spoken" id={`${id}-value`}>{text === '' ? w.empty : spoken}</span>
                {readOnly === true ? null : <Icon name="calendar" size={18} />}
            </button>
            {name !== undefined ? (
                <>
                    <input type="hidden" name={`${name}[start]`} value={value.start} />
                    <input type="hidden" name={`${name}[end]`} value={value.end} />
                    <input type="hidden" name={`${name}[allDay]`} value={value.allDay ? '1' : '0'} />
                </>
            ) : null}
            {picker !== null ? (
                <PeriodPicker
                    anchor={field}
                    state={picker}
                    onState={setPicker}
                    label={label}
                    profile={profile}
                    words={w}
                    today={todayIn(profile.timeZone, now())}
                    allDayChoice={allDayChoice}
                    onDone={choose}
                    onCancel={close}
                />
            ) : null}
            {error != null ? <p className="cms-field__error" id={`${id}-error`} role="alert">{error}</p> : null}
            {help != null ? <p className="cms-field__help" id={`${id}-help`}>{help}</p> : null}
        </div>
    );
}

/** Below the tablet breakpoint the picker is a sheet at the foot of the screen. */
const PHONE = '(max-width: 599.98px)';

/**
 * Where a picker's panel stands: drawn in the page's body, so no box that clips or scrolls around its button cuts it;
 * under the button, its start on the button's, kept inside the viewport and above the button when there is no room
 * below. On a phone, a sheet at the foot of the screen (CSS). Placed again on a resize, a scroll, or a change in `again`.
 */
export function usePanelPlace(anchor: RefObject<HTMLElement | null>, panel: RefObject<HTMLElement | null>, again: readonly unknown[]): { x: number; y: number } | 'sheet' | null {
    const [pos, setPos] = useState<{ x: number; y: number } | 'sheet' | null>(null);
    useLayoutEffect(() => {
        const place = (): void => {
            if (window.matchMedia?.(PHONE).matches === true) {
                setPos('sheet');
                return;
            }
            const box = anchor.current?.getBoundingClientRect();
            const el = panel.current;
            if (box === undefined || el === null) return;
            const w = el.offsetWidth;
            const h = el.offsetHeight;
            const below = box.bottom + 4;
            const y = below + h > window.innerHeight && box.top - 4 - h >= 0 ? box.top - 4 - h : below;
            setPos({ x: Math.max(0, Math.min(box.left, window.innerWidth - w)), y: Math.max(0, Math.min(y, window.innerHeight - h)) });
        };
        place();
        window.addEventListener('resize', place);
        window.addEventListener('scroll', place, true);
        return () => {
            window.removeEventListener('resize', place);
            window.removeEventListener('scroll', place, true);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [anchor, ...again]);
    return pos;
}

function PeriodPicker({ anchor, state, onState, label, profile, words, today, allDayChoice, onDone, onCancel }: {
    anchor: RefObject<HTMLButtonElement | null>;
    state: PickerState;
    onState: (next: PickerState) => void;
    label: ReactNode;
    profile: PeriodProfile;
    words: PeriodWords;
    today: string;
    allDayChoice: boolean;
    onDone: (value: PeriodValue) => void;
    onCancel: () => void;
}): ReactNode {
    const panel = useRef<HTMLDivElement>(null);
    const grid = useRef<HTMLTableElement>(null);
    const titleId = useId();
    const [moved, setMoved] = useState(false);
    const send = (event: Parameters<typeof pickerReduce>[1]): void => onState(pickerReduce(state, event));
    const weeks = pickerMonth(state, today);
    const result = pickerResult(state);
    const month = `${words.months[parseInt(state.month.slice(5, 7), 10) - 1] ?? ''} ${state.month.slice(0, 4)}`;

    // The keyboard's day takes the focus when it moves, so arrows walk the calendar.
    useEffect(() => {
        if (moved) grid.current?.querySelector<HTMLElement>('[tabindex="0"]')?.focus();
    }, [state.focus, moved]);
    const pos = usePanelPlace(anchor, panel, [state.allDay, state.month]);

    useEffect(() => {
        panel.current?.querySelector<HTMLElement>('[tabindex="0"]')?.focus();
        // A press on the field itself is the field's (it closes the picker); any other outside the panel cancels.
        const outside = (event: MouseEvent): void => {
            const target = event.target as Node;
            if (panel.current !== null && !panel.current.contains(target) && !anchor.current?.contains(target)) onCancel();
        };
        // Opening only: the panel takes the focus once, and a press outside it is a cancel.
        document.addEventListener('mousedown', outside);
        return () => document.removeEventListener('mousedown', outside);
    }, []);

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
            className="cms-period__panel"
            role="dialog"
            aria-modal="false"
            aria-labelledby={titleId}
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
            <table ref={grid} className="cms-period__grid" role="grid" aria-label={month} onKeyDown={onGridKey} onMouseLeave={() => send({ type: 'hover', date: null })}>
                <thead>
                    <tr>{words.weekdays.map(day => <th key={day} scope="col" abbr={day}>{day}</th>)}</tr>
                </thead>
                <tbody>
                    {weeks.map(week => (
                        <tr key={week[0]!.date}>
                            {week.map(day => (
                                <td
                                    key={day.date}
                                    role="gridcell"
                                    aria-selected={day.role !== null}
                                    aria-current={day.today ? 'date' : undefined}
                                    className={cx('cms-period__day', !day.inMonth && 'is-outside', day.today && 'is-today', day.role !== null && `is-${day.role}`)}
                                    tabIndex={day.focused ? 0 : -1}
                                    data-date={day.date}
                                    onClick={() => send({ type: 'day', date: day.date })}
                                    onMouseEnter={() => { if (state.choosingEnd) send({ type: 'hover', date: day.date }); }}
                                >
                                    {day.day}
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
            <div className="cms-period__times">
                {allDayChoice ? <Toggle label={words.allDay} checked={state.allDay} onChange={on => send({ type: 'allDay', on })} /> : null}
                {state.allDay ? null : (
                    <div className="cms-period__time-pair">
                        <TimeBox label={words.start} time={state.startTime} profile={profile} refusal={state.startRefusal} onTime={raw => send({ type: 'time', side: 'start', raw })} />
                        <TimeBox label={words.end} time={state.endTime} profile={profile} refusal={state.endRefusal} onTime={raw => send({ type: 'time', side: 'end', raw })} />
                    </div>
                )}
            </div>
            {result.kind === 'refused' ? <p className="cms-period__refusal" role="alert">{result.reason}</p> : null}
            <div className="cms-period__foot">
                <button type="button" className="cms-button" onClick={onCancel}>{words.cancel}</button>
                <button
                    type="button"
                    className="cms-button cms-button--primary"
                    aria-disabled={result.kind === 'refused' || undefined}
                    onClick={() => { if (result.kind === 'value') onDone(result.value); }}
                >
                    {words.done}
                </button>
            </div>
        </div>,
        document.body,
    );
}

/** A time typed in the person's 12 or 24 hour form; read when it is left or Enter is pressed. */
function TimeBox({ label, time, profile, refusal, onTime }: {
    label: string;
    time: string;
    profile: PeriodProfile;
    refusal: string | null;
    onTime: (raw: string) => void;
}): ReactNode {
    const id = useId();
    const [raw, setRaw] = useState(formatTime(time, profile.timeFormat));
    useEffect(() => setRaw(formatTime(time, profile.timeFormat)), [time, profile.timeFormat]);
    return (
        <span className={cx('cms-period__time', refusal !== null && 'is-invalid')}>
            <label htmlFor={id}>{label}</label>
            <input
                id={id}
                className="cms-input"
                value={raw}
                inputMode="text"
                autoComplete="off"
                aria-invalid={refusal !== null || undefined}
                onChange={e => setRaw(e.target.value)}
                onBlur={() => onTime(raw)}
                onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); onTime(raw); } }}
            />
        </span>
    );
}
