import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { State, STATE_DELAY_MS } from '../src';
import css from '../src/kit.css?raw';

describe('State', () => {
    beforeEach(() => vi.useFakeTimers({ shouldAdvanceTime: true }));
    afterEach(() => vi.useRealTimers());

    it('loading shows nothing until the delay -- neither spinner nor title -- then both; its title is announced from the start', () => {
        render(<State kind="loading" title="Reading the messages" />);
        const status = screen.getByRole('status');
        expect(status).toHaveAttribute('aria-live', 'polite');
        expect(status).toHaveClass('is-waiting');
        // In the live region from the start, visually hidden while waiting.
        expect(status).toHaveTextContent('Reading the messages');

        act(() => void vi.advanceTimersByTime(STATE_DELAY_MS - 1));
        expect(status).toHaveClass('is-waiting');
        act(() => void vi.advanceTimersByTime(1));
        expect(status).not.toHaveClass('is-waiting');
        expect(status.querySelector('.cms-state__spinner')).not.toBeNull();
    });

    it('a read answered before the delay shows no loading state at all', () => {
        const { rerender } = render(<State kind="loading" title="Reading" />);
        act(() => void vi.advanceTimersByTime(STATE_DELAY_MS / 2));
        rerender(<State kind="empty" title="No messages" />);
        const status = screen.getByRole('status');
        expect(status).not.toHaveClass('is-waiting');
        expect(status.querySelector('.cms-state__spinner')).toBeNull();
        expect(status).toHaveTextContent('No messages');
    });

    it('every other kind shows at once, the caller\'s words as given and none of its own', () => {
        render(<State kind="denied" title="Not yours to read" description="Ask the owner to share it." />);
        const status = screen.getByRole('status');
        expect(status).not.toHaveClass('is-waiting');
        expect(status.textContent).toBe('Not yours to read' + 'Ask the owner to share it.');
    });

    it('an error with an action: the label is the caller\'s, and pressing it acts', async () => {
        const onAction = vi.fn();
        render(<State kind="error" title="Could not read the folder" action={{ label: 'Try again', onAction }} />);
        await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
        expect(onAction).toHaveBeenCalledOnce();
    });

    it('a refusal offers no action: trying again would be refused again', () => {
        render(<State kind="denied" title="Not yours to read" action={{ label: 'Try again', onAction: () => undefined }} />);
        expect(screen.queryByRole('button')).toBeNull();
    });

    it('placement: page and inline with the caller\'s title and description; a section inside a card is its title alone', () => {
        for (const placement of ['page', 'block', 'inline'] as const) {
            const { unmount } = render(<State kind="empty" title="Nothing here" description="Why" placement={placement} />);
            const status = screen.getByRole('status');
            expect(status).toHaveClass(`cms-state--${placement}`);
            expect(status.textContent).toBe(placement === 'block' ? 'Nothing here' : 'Nothing hereWhy');
            unmount();
        }
        // With no placement given, a state is a pane's or a page's.
        render(<State kind="empty" title="Nothing here" />);
        expect(screen.getByRole('status')).toHaveClass('cms-state--page');
    });

    it('a section inside a card: no icon and no glyph, and its action a quiet link on the same line', () => {
        const onAction = vi.fn();
        const { container, rerender } = render(<State kind="empty" placement="block" icon="chat-dots" title="No attachments" />);
        expect(container.querySelector('.cms-state__icon')).toBeNull();
        rerender(<State kind="error" placement="block" title="The list could not be read" action={{ label: 'Try again', onAction }} />);
        expect(container.querySelector('svg')).toBeNull();
        const action = screen.getByRole('button', { name: 'Try again' });
        expect(action).toHaveClass('cms-button--quiet');
        action.click();
        expect(onAction).toHaveBeenCalledTimes(1);
    });

    it('its sizes and colours are the design tokens\' state-* tokens, and a page state fills its free area with no least height', () => {
        expect(css).toMatch(/\.cms-state \{[^}]*gap: var\(--cms-state-gap\)/);
        expect(css).toMatch(/\.cms-state--page \{[^}]*flex: 1 1 auto;[^}]*min-height: 100%;[^}]*padding: var\(--cms-state-page-padding-block\) var\(--cms-state-page-padding-inline\)/);
        expect(css).not.toMatch(/\.cms-state--page \{[^}]*50vh/);
        expect(css).toMatch(/\.cms-state--page \.cms-state__icon svg \{ width: var\(--cms-state-icon-size-page\)/);
        expect(css).toMatch(/\.cms-state__title \{[^}]*var\(--cms-state-title-color\)[^}]*var\(--cms-state-title-size\)[^}]*var\(--cms-state-title-weight\)/);
        expect(css).toMatch(/\.cms-state__description \{ max-width: var\(--cms-state-measure\)/);
        expect(css).toMatch(/\.cms-state--block \{[^}]*color: var\(--cms-state-block-color\); font-size: var\(--cms-state-block-size\)/);
        expect(css).not.toMatch(/\.cms-empty\b/);
    });
    it('shows the caller\'s description in every placement, inline too', () => {
        render(<State kind="error" title="Not synced" description="The server did not answer." placement="inline" />);
        expect(screen.getByText('The server did not answer.')).toBeInTheDocument();
    });

    it('the empty kind draws its icon above the title, decorative, at page size; no other kind does', () => {
        const { container, rerender } = render(<State kind="empty" placement="page" icon="chat-dots" title="No conversation open" description="Pick a conversation from the list." />);
        const icon = container.querySelector('.cms-state__icon');
        expect(icon).toHaveAttribute('aria-hidden', 'true');
        expect(icon?.querySelector('svg')).toHaveAttribute('width', '32');
        expect(icon!.compareDocumentPosition(container.querySelector('.cms-state__title')!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
        rerender(<State kind="empty" icon="folder2-open" title="This folder is empty" />);
        expect(container.querySelector('.cms-state__icon svg')).toHaveAttribute('width', '32');
        rerender(<State kind="error" icon="chat-dots" title="It could not be read" />);
        expect(container.querySelector('.cms-state__icon')).toBeNull();
        // A name the kit does not draw leaves no empty box: the state is its words alone.
        rerender(<State kind="empty" icon="no-such-icon" title="Nothing here" />);
        expect(container.querySelector('.cms-state__icon')).toBeNull();
    });
});
