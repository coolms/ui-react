import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { PeriodField } from '../src';

type Value = { start: string; end: string; allDay: boolean };
const ISO = { dateFormat: 'yyyy-MM-dd', timeFormat: '24h' as const, timeZone: 'Europe/Berlin' };
const NAMED = { dateFormat: 'd MMM yyyy', timeFormat: '24h' as const, timeZone: 'Europe/Berlin' };
const NOW = (): Date => new Date('2026-11-10T09:00:00Z');

function Held({ initial, profile = NAMED, onChange }: { initial: Value; profile?: typeof NAMED; onChange?: (value: Value) => void }) {
    const [value, setValue] = useState(initial);
    return <PeriodField label="When" value={value} profile={profile} now={NOW} onChange={(next) => { setValue(next); onChange?.(next); }} />;
}

describe('PeriodField', () => {
    it("reads the period compactly in the profile's format, and speaks it apart", () => {
        render(<Held initial={{ start: '2026-11-09', end: '2026-11-11', allDay: true }} />);
        const field = screen.getByRole('button', { name: 'When 9 to 11 Nov 2026' });
        expect(field).toHaveTextContent('9-11 Nov 2026');
        expect(field).toHaveAttribute('aria-haspopup', 'dialog');
    });

    it("never shows the device's own date form: a yyyy-MM-dd profile reads yyyy-MM-dd", () => {
        render(<Held initial={{ start: '2026-11-09T10:00:00', end: '2026-11-09T11:00:00', allDay: false }} profile={ISO} />);
        const field = screen.getByRole('button', { name: /^When/ });
        expect(field).toHaveTextContent('2026-11-09, 10:00-11:00');
        expect(field.textContent).not.toContain('09.11.2026');
    });

    it('opens one calendar: a first and a last day chosen by pointer give the value on Done', async () => {
        const onChange = vi.fn();
        render(<Held initial={{ start: '2026-11-09', end: '2026-11-09', allDay: true }} onChange={onChange} />);
        await userEvent.click(screen.getByRole('button', { name: /^When/ }));
        const dialog = screen.getByRole('dialog', { name: 'When' });
        const grid = within(dialog).getByRole('grid', { name: 'November 2026' });
        await userEvent.click(within(grid).getByText('12'));
        await userEvent.click(within(grid).getByText('14'));
        expect(within(grid).getByText('13')).toHaveClass('is-inside');
        await userEvent.click(within(dialog).getByRole('button', { name: 'Done' }));
        expect(onChange).toHaveBeenCalledWith({ start: '2026-11-12', end: '2026-11-14', allDay: true });
        expect(screen.queryByRole('dialog')).toBeNull();
        expect(screen.getByRole('button', { name: /^When/ })).toHaveTextContent('12-14 Nov 2026');
        expect(screen.getByRole('button', { name: /^When/ })).toHaveFocus();
    });

    it('walks the calendar by keyboard: arrows move the day, Enter chooses, the month follows', async () => {
        const onChange = vi.fn();
        render(<Held initial={{ start: '2026-11-30', end: '2026-11-30', allDay: true }} onChange={onChange} />);
        await userEvent.click(screen.getByRole('button', { name: /^When/ }));
        const dialog = screen.getByRole('dialog');
        expect(document.activeElement).toHaveAttribute('data-date', '2026-11-30');
        await userEvent.keyboard('{Enter}{ArrowRight}{ArrowRight}');
        expect(document.activeElement).toHaveAttribute('data-date', '2026-12-02');
        expect(within(dialog).getByRole('grid', { name: 'December 2026' })).toBeInTheDocument();
        await userEvent.keyboard('{Enter}');
        await userEvent.click(within(dialog).getByRole('button', { name: 'Done' }));
        expect(onChange).toHaveBeenCalledWith({ start: '2026-11-30', end: '2026-12-02', allDay: true });
    });

    it('a refused time keeps Done from choosing and says why; putting it right lets it through', async () => {
        const onChange = vi.fn();
        render(<Held initial={{ start: '2026-11-09T10:00:00', end: '2026-11-09T11:00:00', allDay: false }} onChange={onChange} />);
        await userEvent.click(screen.getByRole('button', { name: /^When/ }));
        const dialog = screen.getByRole('dialog');
        const start = within(dialog).getByLabelText('Start');
        await userEvent.clear(start);
        await userEvent.type(start, '25:00{Enter}');
        expect(within(dialog).getByRole('alert')).toHaveTextContent('This is not a time: 25:00');
        const done = within(dialog).getByRole('button', { name: 'Done' });
        expect(done).toHaveAttribute('aria-disabled', 'true');
        await userEvent.click(done);
        expect(onChange).not.toHaveBeenCalled();
        await userEvent.clear(start);
        await userEvent.type(start, '09:30{Enter}');
        await userEvent.click(done);
        expect(onChange).toHaveBeenCalledWith({ start: '2026-11-09T09:30:00', end: '2026-11-09T11:00:00', allDay: false });
    });

    it('marks today in the person\'s zone, and Escape or a press outside cancels with nothing changed', async () => {
        const onChange = vi.fn();
        render(<Held initial={{ start: '2026-11-09', end: '2026-11-09', allDay: true }} onChange={onChange} />);
        await userEvent.click(screen.getByRole('button', { name: /^When/ }));
        expect(within(screen.getByRole('dialog')).getByText('10')).toHaveAttribute('aria-current', 'date');
        await userEvent.keyboard('{Escape}');
        expect(screen.queryByRole('dialog')).toBeNull();
        await userEvent.click(screen.getByRole('button', { name: /^When/ }));
        fireEvent.mouseDown(document.body);
        expect(screen.queryByRole('dialog')).toBeNull();
        expect(onChange).not.toHaveBeenCalled();
    });

    it('All day is a switch: on, the times go and Done gives the days alone', async () => {
        const onChange = vi.fn();
        render(<Held initial={{ start: '2026-11-09T10:00:00', end: '2026-11-11T11:00:00', allDay: false }} onChange={onChange} />);
        await userEvent.click(screen.getByRole('button', { name: /^When/ }));
        const dialog = screen.getByRole('dialog');
        expect(within(dialog).getByLabelText('Start')).toBeInTheDocument();
        await userEvent.click(within(dialog).getByRole('switch', { name: 'All day' }));
        expect(within(dialog).queryByLabelText('Start')).toBeNull();
        await userEvent.click(within(dialog).getByRole('button', { name: 'Done' }));
        expect(onChange).toHaveBeenCalledWith({ start: '2026-11-09', end: '2026-11-11', allDay: true });
    });

    it('draws the picker in the page body, so a box that clips around the field never cuts it', async () => {
        const { container } = render(
            <div style={{ overflow: 'hidden', height: 80 }} data-testid="clip">
                <Held initial={{ start: '2026-11-09', end: '2026-11-09', allDay: true }} />
            </div>,
        );
        await userEvent.click(screen.getByRole('button', { name: /^When/ }));
        const dialog = screen.getByRole('dialog');
        expect(screen.getByTestId('clip')).not.toContainElement(dialog);
        expect(container).not.toContainElement(dialog);
        expect(dialog.parentElement).toBe(document.body);
    });

    it('opens above the field when there is no room below it', async () => {
        const height = window.innerHeight;
        render(<Held initial={{ start: '2026-11-09', end: '2026-11-09', allDay: true }} />);
        const field = screen.getByRole('button', { name: /^When/ });
        // The field near the foot of the window; the panel 300 high.
        vi.spyOn(field, 'getBoundingClientRect').mockReturnValue({ top: height - 60, bottom: height - 20, left: 40, right: 340, width: 300, height: 40, x: 40, y: height - 60, toJSON: () => ({}) });
        const offset = vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(300);
        await userEvent.click(field);
        const dialog = screen.getByRole('dialog');
        expect(dialog.style.top).toBe(`${height - 60 - 4 - 300}px`);
        expect(dialog.style.left).toBe('40px');
        offset.mockRestore();
    });

    it('a press on the field while the picker is open closes it', async () => {
        render(<Held initial={{ start: '2026-11-09', end: '2026-11-09', allDay: true }} />);
        const field = screen.getByRole('button', { name: /^When/ });
        await userEvent.click(field);
        expect(field).toHaveAttribute('aria-expanded', 'true');
        await userEvent.click(field);
        expect(screen.queryByRole('dialog')).toBeNull();
        expect(field).toHaveAttribute('aria-expanded', 'false');
    });

    it('a read-only field shows the period and opens nothing', async () => {
        render(<PeriodField label="When" value={{ start: '2026-11-09', end: '2026-11-11', allDay: true }} profile={NAMED} readOnly onChange={() => undefined} />);
        await userEvent.click(screen.getByRole('button', { name: /^When/ }));
        expect(screen.queryByRole('dialog')).toBeNull();
    });
});
