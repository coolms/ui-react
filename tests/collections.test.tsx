import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ContextMenu, List, offerFor, type MenuItem } from '../src';
import css from '../src/kit.css?raw';

const rows = [{ id: '1', primary: 'Hello', secondary: 'Ada' }, { id: '2', primary: 'Invoice', meta: 'Mon' }];

describe('List', () => {
    it('loading, empty and error each take the place of the rows', () => {
        const { rerender } = render(<List label="Messages" rows={null} loadingText="Loading messages" />);
        expect(screen.getByRole('status')).toHaveTextContent('Loading messages');
        rerender(<List label="Messages" rows={[]} emptyTitle="No messages" />);
        expect(screen.getByText('No messages')).toBeInTheDocument();
        rerender(<List label="Messages" rows={rows} error="The server did not answer." onRetry={() => undefined} />);
        expect(screen.getByRole('alert')).toHaveTextContent('The server did not answer.');
        expect(screen.queryByRole('listbox')).toBeNull();
    });

    it('populated and selected; a press opens; arrows move; Enter opens', async () => {
        const onOpen = vi.fn();
        render(<List label="Messages" rows={rows} selected="2" onOpen={onOpen} />);
        expect(screen.getAllByRole('option')).toHaveLength(2);
        const selected = screen.getByRole('option', { selected: true });
        expect(selected).toHaveTextContent('Invoice');
        await userEvent.click(screen.getByText('Hello'));
        expect(onOpen).toHaveBeenLastCalledWith('1');
        selected.focus();
        await userEvent.keyboard('{ArrowUp}');
        expect(screen.getByRole('option', { name: /Hello/ })).toHaveFocus();
        onOpen.mockClear();
        await userEvent.keyboard('{Enter}');
        expect(onOpen).toHaveBeenCalledWith('1');
    });

    it('right-click asks for the row menu at the point, not the browser one', () => {
        const onRowMenu = vi.fn();
        render(<List label="Messages" rows={rows} onRowMenu={onRowMenu} />);
        const notPrevented = fireEvent.contextMenu(screen.getByText('Invoice'), { clientX: 40, clientY: 50 });
        expect(notPrevented).toBe(false);
        expect(onRowMenu).toHaveBeenCalledWith('2', { x: 40, y: 50 });
    });
});

describe('ContextMenu', () => {
    // A size spy is put back even when an expectation fails, so no later test measures a made-up menu.
    afterEach(() => vi.restoreAllMocks());

    const items = (onSelect = vi.fn()): MenuItem[] => [
        { id: 'open', label: 'Open', offer: offerFor('allowed', { elevates: false }), onSelect },
        { id: 'share', label: 'Share', offer: offerFor('elevate', { elevates: true }), onSelect },
        { id: 'move', label: 'Move', offer: offerFor('denied', { elevates: false, showRefused: true, refusal: 'The space is read-only' }), onSelect },
        { id: 'purge', label: 'Purge', offer: offerFor('elevate', { elevates: false }), onSelect },
        { id: 'delete', label: 'Delete', danger: true, offer: offerFor('allowed', { elevates: false }), onSelect },
    ];

    it('open: withheld items are not drawn; locked, refused and danger are marked', () => {
        render(<ContextMenu at={{ x: 10, y: 10 }} items={items()} onClose={() => undefined} />);
        const drawn = screen.getAllByRole('menuitem');
        expect(drawn.map(i => i.querySelector('.cms-menu__label')?.textContent)).toEqual(['Open', 'Share', 'Move', 'Delete']);
        expect(drawn[1]).toHaveClass('is-locked');
        expect(drawn[2]).toHaveAttribute('aria-disabled', 'true');
        expect(drawn[2]).toHaveTextContent('The space is read-only');
        // item-disabled: its reason is its description, not only text beside it.
        expect(drawn[2]).toHaveAccessibleDescription('The space is read-only');
        expect(drawn[0]).not.toHaveAttribute('aria-describedby');
        expect(drawn[3]).toHaveClass('is-danger');
        expect(drawn[0]).toHaveFocus();
    });

    it('opens with its top left at the point, or with its bottom right there (upwards from a floating button), inside the viewport', () => {
        vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(160);
        vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(96);
        // A menu 160 x 96 px.
        const place = () => {
            const menu = screen.getByRole('menu');
            return { left: menu.style.left, top: menu.style.top };
        };
        const { rerender } = render(<ContextMenu at={{ x: 300, y: 400 }} items={items()} onClose={() => undefined} />);
        expect(place()).toEqual({ left: '300px', top: '400px' });
        rerender(<ContextMenu at={{ x: 300, y: 400 }} corner="bottom-right" items={items()} onClose={() => undefined} />);
        expect(place()).toEqual({ left: '140px', top: '304px' });
        // Near the top left, upwards still stays inside the viewport.
        rerender(<ContextMenu at={{ x: 50, y: 40 }} corner="bottom-right" items={items()} onClose={() => undefined} />);
        expect(place()).toEqual({ left: '0px', top: '0px' });
    });

    it('a refused item does nothing; a chosen one closes the menu', async () => {
        const onSelect = vi.fn();
        const onClose = vi.fn();
        render(<ContextMenu at={{ x: 10, y: 10 }} items={items(onSelect)} onClose={onClose} />);
        await userEvent.click(screen.getByText('Move'));
        expect(onSelect).not.toHaveBeenCalled();
        await userEvent.click(screen.getByText('Open'));
        expect(onClose).toHaveBeenCalledOnce();
        expect(onSelect).toHaveBeenCalledOnce();
    });

    it('Escape and a press outside close it; nothing offered draws nothing', async () => {
        const onClose = vi.fn();
        const { rerender } = render(<ContextMenu at={{ x: 10, y: 10 }} items={items()} onClose={onClose} />);
        await userEvent.keyboard('{Escape}');
        fireEvent.mouseDown(document.body);
        expect(onClose).toHaveBeenCalledTimes(2);
        rerender(<ContextMenu at={{ x: 10, y: 10 }} items={[items()[3]!]} onClose={onClose} />);
        expect(screen.queryByRole('menu')).toBeNull();
    });
});

describe('a menu\'s refused items', () => {
    const refused = (id: string, refusal: string): MenuItem => ({ id, label: id, offer: offerFor('denied', { elevates: false, showRefused: true, refusal }), onSelect: vi.fn() });
    const open: MenuItem = { id: 'Open', label: 'Open', offer: offerFor('allowed', { elevates: false }), onSelect: vi.fn() };
    const said = 'This mailbox is shared with you to read only.';

    it('one reason given by every refused item is said once, at the top, and each item only dimmed', () => {
        render(<ContextMenu at={{ x: 10, y: 10 }} items={[refused('New folder inside', said), refused('Rename', said), refused('Mark all as read', said)]} onClose={() => undefined} />);
        const menu = screen.getByRole('menu');
        expect(menu.querySelectorAll('.cms-menu__reason')).toHaveLength(1);
        expect(menu.firstElementChild).toHaveClass('cms-menu__reason');
        expect(menu.firstElementChild).toHaveTextContent(said);
        expect(menu.querySelectorAll('.cms-menu__refusal')).toHaveLength(0);
        for (const item of screen.getAllByRole('menuitem')) {
            expect(item).toHaveAttribute('aria-disabled', 'true');
            expect(item).toHaveAccessibleDescription(said);
            expect(item).toHaveTextContent(item.querySelector('.cms-menu__label')!.textContent!);
        }
    });

    it('reasons that differ, or a lone one, go on a line of their own under their item\'s label', () => {
        const { unmount } = render(<ContextMenu at={{ x: 10, y: 10 }} items={[open, refused('Rename', 'A system folder keeps its name.'), refused('Delete', said)]} onClose={() => undefined} />);
        expect(screen.getByRole('menu').querySelector('.cms-menu__reason')).toBeNull();
        const [, rename, del] = screen.getAllByRole('menuitem');
        for (const [item, why] of [[rename, 'A system folder keeps its name.'], [del, said]] as const) {
            const text = item!.querySelector('.cms-menu__text')!;
            expect([...text.children].map((child) => child.className)).toEqual(['cms-menu__label', 'cms-menu__refusal']);
            expect(item).toHaveAccessibleDescription(why);
        }
        unmount();
        render(<ContextMenu at={{ x: 10, y: 10 }} items={[open, refused('Rename', said)]} onClose={() => undefined} />);
        expect(screen.getByRole('menu').querySelector('.cms-menu__reason')).toBeNull();
        expect(screen.getAllByRole('menuitem')[1]!.querySelector('.cms-menu__refusal')).toHaveTextContent(said);
    });

    it('a label keeps one line, never wrapped word by word, its reason the line below', () => {
        expect(css).toMatch(/\.cms-menu__text \{ display: flex; flex: 1; flex-direction: column;/);
        expect(css).toMatch(/\.cms-menu__label \{ display: flex; flex: 1; align-items: center; gap: 8px; overflow: hidden; white-space: nowrap; min-width: 0; \}/);
        expect(css).toMatch(/\.cms-menu \{ max-width: calc\(100vw - 16px\); \}/);
    });
});

describe('a toast at phone width', () => {
    it('sits above the bottom section bar and a screen\'s floating primary, never over either', () => {
        expect(css).toMatch(/:root:has\(\.cms-shell\) \.cms-toast-region \{ bottom: calc\(var\(--cms-tabbar-height\) \+ env\(safe-area-inset-bottom, 0px\) \+ 8px \+ var\(--toast-lift, 0px\)\); \}/);
        // Above a screen's floating primary too, by that button's own height and gap.
        expect(css).toMatch(/:root:has\(\.cms-shell \.cms-screen__primary\) \{ --toast-lift: calc\(var\(--cms-control-height-lg\) \+ var\(--cms-space-3\) \+ var\(--cms-space-4\)\); \}/);
    });
});

describe('a menu item\'s icon', () => {
    it('stands on one line with its words, centred on them', () => {
        expect(css).toMatch(/\.cms-menu__label \{ display: flex; flex: 1; align-items: center;[^}]*min-width: 0; \}/);
        expect(css).toMatch(/\.cms-menu__label > svg \{ flex: none; \}/);
    });
});

describe('a list with no rows', () => {
    it('is the page empty state: its icon, title and one line, centred in the pane', () => {
        const { container, rerender } = render(<List label="Files" rows={[]} emptyTitle="This folder is empty." emptyHint="Add files with New." emptyIcon="folder2-open" />);
        const state = screen.getByRole('status');
        expect(state).toHaveClass('cms-state', 'cms-state--page', 'cms-state--empty');
        expect(container.querySelector('.cms-state__icon')).toHaveAttribute('aria-hidden', 'true');
        expect(container.querySelector('.cms-state__icon svg')).toHaveAttribute('width', '32');
        expect(state).toHaveTextContent('This folder is empty.Add files with New.');
        // Without an icon, or with a name the kit does not draw, no empty box is left.
        rerender(<List label="Files" rows={[]} emptyTitle="This folder is empty." />);
        expect(container.querySelector('.cms-state__icon')).toBeNull();
        rerender(<List label="Files" rows={[]} emptyTitle="This folder is empty." emptyIcon="no-such-icon" />);
        expect(container.querySelector('.cms-state__icon')).toBeNull();
    });
});

describe("a list row's time", () => {
    it('is in the muted text colour, as the row\'s secondary line is, never a colour of its own', () => {
        const rule = (selector: string) => css.split('\n').find((line) => line.trim().startsWith(`${selector} {`)) ?? '';
        expect(rule('.cms-list__meta')).toContain('color: var(--cms-text-muted);');
    });
});
