import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { SplitButton, type SplitButtonAction } from '../src';

function actions(): { readonly list: SplitButtonAction[]; readonly ran: string[] } {
    const ran: string[] = [];
    const list: SplitButtonAction[] = [
        { id: 'save-close', label: 'Save and close', onSelect: () => ran.push('save-close') },
        { id: 'save-as', label: 'Save as', onSelect: () => ran.push('save-as') },
        { id: 'export', label: 'Export', disabledReason: 'Nothing to export yet.', onSelect: () => ran.push('export') },
    ];
    return { list, ran };
}

describe('SplitButton', () => {
    it('the primary is one press and never in the menu; the arrow is a menu button of its own', async () => {
        const onPress = vi.fn();
        render(<SplitButton label="Save" onPress={onPress} actions={actions().list} />);
        await userEvent.click(screen.getByRole('button', { name: 'Save' }));
        expect(onPress).toHaveBeenCalledTimes(1);
        const arrow = screen.getByRole('button', { name: 'More actions' });
        expect(arrow).toHaveAttribute('aria-haspopup', 'menu');
        expect(arrow).toHaveAttribute('aria-expanded', 'false');
        await userEvent.click(arrow);
        expect(arrow).toHaveAttribute('aria-expanded', 'true');
        expect(screen.getAllByRole('menuitem').map(i => i.querySelector('.cms-menu__label')?.textContent)).toEqual(['Save and close', 'Save as', 'Export']);
    });

    it('no further actions, no arrow: a plain button', () => {
        render(<SplitButton label="Save" onPress={() => undefined} actions={[]} />);
        expect(screen.getAllByRole('button')).toHaveLength(1);
    });

    it('ArrowDown on the arrow opens on the first item, ArrowUp on the last, and the item holds the focus', () => {
        const { unmount } = render(<SplitButton label="Save" onPress={() => undefined} actions={actions().list} />);
        fireEvent.keyDown(screen.getByRole('button', { name: 'More actions' }), { key: 'ArrowDown' });
        expect(document.activeElement).toBe(screen.getAllByRole('menuitem')[0]);
        unmount();
        render(<SplitButton label="Save" onPress={() => undefined} actions={actions().list} />);
        fireEvent.keyDown(screen.getByRole('button', { name: 'More actions' }), { key: 'ArrowUp' });
        expect(document.activeElement).toBe(screen.getAllByRole('menuitem')[2]);
    });

    it('a disabled item is reached by the keys, says its reason, and choosing it keeps the menu open', () => {
        const { list, ran } = actions();
        const onRefused = vi.fn();
        render(<SplitButton label="Save" onPress={() => undefined} actions={list} onRefused={onRefused} />);
        fireEvent.keyDown(screen.getByRole('button', { name: 'More actions' }), { key: 'ArrowDown' });
        const menu = screen.getByRole('menu');
        fireEvent.keyDown(menu, { key: 'ArrowDown' });
        fireEvent.keyDown(menu, { key: 'ArrowDown' });
        const exportItem = screen.getAllByRole('menuitem')[2]!;
        expect(document.activeElement).toBe(exportItem);
        expect(exportItem).toHaveAttribute('aria-disabled', 'true');
        expect(exportItem).toHaveAccessibleDescription('Nothing to export yet.');
        fireEvent.keyDown(menu, { key: 'Enter' });
        expect(onRefused).toHaveBeenCalledWith('Nothing to export yet.');
        expect(ran).toEqual([]);
        expect(screen.getByRole('menu')).toBeInTheDocument();
        fireEvent.click(exportItem);
        expect(onRefused).toHaveBeenCalledTimes(2);
        expect(screen.getByRole('menu')).toBeInTheDocument();
    });

    it('choosing an item runs it, closes the menu and puts the focus on the primary', () => {
        const { list, ran } = actions();
        render(<SplitButton label="Save" onPress={() => undefined} actions={list} />);
        fireEvent.keyDown(screen.getByRole('button', { name: 'More actions' }), { key: 'ArrowDown' });
        fireEvent.keyDown(screen.getByRole('menu'), { key: 'ArrowDown' });
        fireEvent.keyDown(screen.getByRole('menu'), { key: ' ' });
        expect(ran).toEqual(['save-as']);
        expect(screen.queryByRole('menu')).toBeNull();
        expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Save' }));
    });

    it('Escape and a press outside close it with the focus on the arrow', () => {
        render(<div><SplitButton label="Save" onPress={() => undefined} actions={actions().list} /><p>outside</p></div>);
        const arrow = screen.getByRole('button', { name: 'More actions' });
        fireEvent.keyDown(arrow, { key: 'ArrowDown' });
        fireEvent.keyDown(screen.getByRole('menu'), { key: 'Escape' });
        expect(screen.queryByRole('menu')).toBeNull();
        expect(document.activeElement).toBe(arrow);
        fireEvent.keyDown(arrow, { key: 'ArrowDown' });
        fireEvent.mouseDown(screen.getByText('outside'));
        expect(screen.queryByRole('menu')).toBeNull();
        expect(document.activeElement).toBe(arrow);
    });

    it('type-ahead moves to the next item starting with the letters, a disabled one included', () => {
        vi.useFakeTimers();
        try {
            render(<SplitButton label="Save" onPress={() => undefined} actions={actions().list} />);
            fireEvent.keyDown(screen.getByRole('button', { name: 'More actions' }), { key: 'ArrowDown' });
            fireEvent.keyDown(screen.getByRole('menu'), { key: 'e' });
            expect(document.activeElement).toBe(screen.getAllByRole('menuitem')[2]);
            act(() => vi.advanceTimersByTime(600));
            fireEvent.keyDown(screen.getByRole('menu'), { key: 's' });
            expect(document.activeElement).toBe(screen.getAllByRole('menuitem')[0]);
        } finally {
            vi.useRealTimers();
        }
    });

    it('a refused primary stays pressable, says its reason, and runs nothing', async () => {
        const onPress = vi.fn();
        const onRefused = vi.fn();
        render(<SplitButton label="Save" onPress={onPress} disabledReason="No changes to save." onRefused={onRefused} actions={actions().list} />);
        const primary = screen.getByRole('button', { name: /^Save/ });
        expect(primary).not.toBeDisabled();
        expect(primary).toHaveAttribute('aria-disabled', 'true');
        expect(primary).toHaveAccessibleDescription('No changes to save.');
        await userEvent.click(primary);
        expect(onPress).not.toHaveBeenCalled();
        expect(onRefused).toHaveBeenCalledWith('No changes to save.');
    });

    it('busy: the primary keeps its place, says so, and cannot be pressed twice', async () => {
        const onPress = vi.fn();
        render(<SplitButton label="Save" busy busyLabel="Saving" onPress={onPress} actions={actions().list} />);
        const primary = screen.getByRole('button', { name: /Saving/ });
        expect(primary).toHaveAttribute('aria-busy', 'true');
        await userEvent.click(primary);
        expect(onPress).not.toHaveBeenCalled();
    });
});
