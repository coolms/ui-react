import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { DayChooser, PeriodField } from '../src';

const PROFILE = { dateFormat: 'yyyy-MM-dd', timeFormat: '24h' as const, timeZone: 'UTC' };
const NOW = () => new Date('2026-12-16T09:00:00Z');
// A daily series from the 15th: December's days from the 15th on, January's every day.
const DECEMBER = new Set(Array.from({ length: 17 }, (_, i) => `2026-12-${String(15 + i).padStart(2, '0')}`));
const JANUARY = new Set(Array.from({ length: 31 }, (_, i) => `2027-01-${String(1 + i).padStart(2, '0')}`));

const settle = () => act(async () => {
    await Promise.resolve();
    await Promise.resolve();
});
const day = (date: string) => document.querySelector<HTMLElement>(`[data-date="${date}"]`)!;

describe('DayChooser', () => {
    it('is one button that opens a calendar on the day given, reading the days first, then marking those offered', async () => {
        let answer: (days: ReadonlySet<string>) => void = () => undefined;
        const offered = vi.fn(() => new Promise<ReadonlySet<string>>((resolve) => { answer = resolve; }));
        render(<DayChooser label="Skip a date" offered={offered} onChoose={() => undefined} profile={PROFILE} opensOn="2026-12-15" now={NOW} />);
        const button = screen.getByRole('button', { name: 'Skip a date' });
        expect(button).toHaveAttribute('aria-haspopup', 'dialog');
        expect(screen.queryByRole('textbox')).toBeNull();
        fireEvent.click(button);
        const dialog = screen.getByRole('dialog');
        expect(within(dialog).getByText('December 2026')).toBeInTheDocument();
        expect(offered).toHaveBeenCalledWith('2026-12');
        expect(within(dialog).getByRole('status')).toHaveTextContent('Reading the days…');
        expect(day('2026-12-20')).toHaveAttribute('aria-disabled', 'true');
        await act(async () => answer(DECEMBER));
        expect(day('2026-12-14')).toHaveAttribute('aria-disabled', 'true');
        expect(day('2026-12-14')).toHaveClass('is-unoffered');
        expect(day('2026-12-20')).not.toHaveAttribute('aria-disabled');
        expect(day('2026-12-20')).toHaveClass('is-offered');
        expect(within(dialog).queryByRole('status')).toBeNull();
    });

    it('chooses nothing on a day not offered, and on an offered one chooses it, closes and gives the focus back', async () => {
        const onChoose = vi.fn();
        render(<DayChooser label="Skip a date" offered={async () => DECEMBER} onChoose={onChoose} profile={PROFILE} opensOn="2026-12-15" now={NOW} />);
        fireEvent.click(screen.getByRole('button', { name: 'Skip a date' }));
        await settle();
        fireEvent.click(day('2026-12-10'));
        expect(onChoose).not.toHaveBeenCalled();
        expect(screen.getByRole('dialog')).toBeInTheDocument();
        fireEvent.click(day('2026-12-22'));
        expect(onChoose).toHaveBeenCalledWith('2026-12-22');
        expect(screen.queryByRole('dialog')).toBeNull();
        expect(screen.getByRole('button', { name: 'Skip a date' })).toHaveFocus();
    });

    it('asks again for the days of another month, and says when a month offers none', async () => {
        const offered = vi.fn(async (month: string) => (month === '2027-01' ? JANUARY : month === '2026-12' ? DECEMBER : new Set<string>()));
        render(<DayChooser label="Skip a date" offered={offered} onChoose={() => undefined} profile={PROFILE} opensOn="2026-12-15" now={NOW} />);
        fireEvent.click(screen.getByRole('button', { name: 'Skip a date' }));
        await settle();
        fireEvent.click(screen.getByRole('button', { name: 'Next month' }));
        await settle();
        expect(offered).toHaveBeenLastCalledWith('2027-01');
        expect(day('2027-01-05')).toHaveClass('is-offered');
        fireEvent.click(screen.getByRole('button', { name: 'Previous month' }));
        fireEvent.click(screen.getByRole('button', { name: 'Previous month' }));
        await settle();
        expect(offered).toHaveBeenLastCalledWith('2026-11');
        expect(screen.getByRole('status')).toHaveTextContent('No day to choose this month.');
    });

    it('says the days could not be read when the host cannot read them, never that there are none, and only for that month', async () => {
        let decemberReads = 0;
        const offered = vi.fn(async (month: string) => {
            if (month === '2026-12' && decemberReads++ === 0) throw new Error('the preview answered 503');
            return month === '2026-12' ? DECEMBER : JANUARY;
        });
        render(<DayChooser label="Skip a date" offered={offered} onChoose={() => undefined} profile={PROFILE} opensOn="2026-12-15" now={NOW} />);
        fireEvent.click(screen.getByRole('button', { name: 'Skip a date' }));
        await settle();
        expect(screen.getByRole('status')).toHaveTextContent('The days could not be read.');
        expect(screen.queryByText('No day to choose this month.')).toBeNull();
        expect(day('2026-12-20')).toHaveAttribute('aria-disabled', 'true');
        fireEvent.click(screen.getByRole('button', { name: 'Next month' }));
        await settle();
        expect(screen.queryByRole('status')).toBeNull();
        expect(day('2027-01-05')).toHaveClass('is-offered');
        // Back on December, read again and read this time: its days, and nothing said of the failed read.
        fireEvent.click(screen.getByRole('button', { name: 'Previous month' }));
        await settle();
        expect(screen.queryByText('The days could not be read.')).toBeNull();
        expect(day('2026-12-20')).toHaveClass('is-offered');
    });

    it('opens on today in the person\'s zone when no day is given, and closes on Escape with nothing chosen', async () => {
        const onChoose = vi.fn();
        render(<DayChooser label="Skip a date" offered={async () => new Set()} onChoose={onChoose} profile={PROFILE} now={NOW} />);
        fireEvent.click(screen.getByRole('button', { name: 'Skip a date' }));
        await settle();
        expect(screen.getByText('December 2026')).toBeInTheDocument();
        fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' });
        expect(screen.queryByRole('dialog')).toBeNull();
        expect(onChoose).not.toHaveBeenCalled();
    });
});

describe('PeriodField, empty', () => {
    it('opens on the month of the day given, else on today in the person\'s zone, never on 1970', () => {
        const empty = { start: '', end: '', allDay: true };
        const { unmount } = render(<PeriodField label="Until" value={empty} onChange={() => undefined} profile={PROFILE} opensOn="2027-03-04" now={NOW} />);
        fireEvent.click(screen.getByRole('button', { name: /Until/ }));
        expect(within(screen.getByRole('dialog')).getByText('March 2027')).toBeInTheDocument();
        unmount();
        render(<PeriodField label="Until" value={empty} onChange={() => undefined} profile={PROFILE} now={NOW} />);
        fireEvent.click(screen.getByRole('button', { name: /Until/ }));
        expect(within(screen.getByRole('dialog')).getByText('December 2026')).toBeInTheDocument();
        expect(screen.queryByText(/1970/)).toBeNull();
    });
});
