import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { FileViewer, type FileViewerSiblings } from '../src';
import css from '../src/kit.css?raw';

const actions = [
    { label: 'Download', icon: null, onSelect: vi.fn() },
    { label: 'Open separately', icon: null, onSelect: vi.fn() },
];
const base = { name: 'report.pdf', badge: 'PDF', closeLabel: 'Close', onClose: () => undefined };
const set = (over: Partial<FileViewerSiblings> = {}): FileViewerSiblings => ({
    position: '2 of 3', index: 1, total: 3, previousLabel: 'Previous file', nextLabel: 'Next file', onPrevious: vi.fn(), onNext: vi.fn(), ...over,
});

describe('FileViewer', () => {
    // This test environment lays nothing out, so nothing has a box unless it is given one.
    beforeEach(() => {
        vi.spyOn(HTMLElement.prototype, 'getClientRects').mockReturnValue([{}] as unknown as DOMRectList);
    });
    afterEach(() => {
        vi.restoreAllMocks();
    });

    it('a dialog named by the file; focus starts on Close, stays inside, and returns to what opened it', async () => {
        render(<button>Open</button>);
        screen.getByRole('button', { name: 'Open' }).focus();
        const view = render(<FileViewer {...base} actions={actions}><p>Content</p></FileViewer>);
        expect(screen.getByRole('dialog', { name: 'report.pdf' })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Close' })).toHaveFocus();
        await userEvent.tab({ shift: true });
        expect(screen.getByRole('button', { name: 'More' })).toHaveFocus();
        await userEvent.tab();
        expect(screen.getByRole('button', { name: 'Close' })).toHaveFocus();
        expect(document.body.style.overflow).toBe('hidden');
        view.unmount();
        expect(document.body.style.overflow).toBe('');
        expect(screen.getByRole('button', { name: 'Open' })).toHaveFocus();
    });

    it('while viewing, Escape and Close leave the viewer', async () => {
        const onClose = vi.fn();
        render(<FileViewer {...base} onClose={onClose}><p>Content</p></FileViewer>);
        await userEvent.keyboard('{Escape}');
        expect(onClose).toHaveBeenCalledTimes(1);
        await userEvent.click(screen.getByRole('button', { name: 'Close' }));
        expect(onClose).toHaveBeenCalledTimes(2);
    });

    it('while editing, Escape belongs to the editor; Done returns to viewing; the file actions give way', async () => {
        const onClose = vi.fn();
        const onDone = vi.fn();
        render(<FileViewer {...base} onClose={onClose} actions={actions} edit={{ label: 'Edit', icon: null, onEdit: vi.fn() }} editing={{ status: 'Saved 12:41', doneLabel: 'Done', onDone, onDirtyClose: vi.fn() }}><textarea aria-label="Editor" /></FileViewer>);
        screen.getByLabelText('Editor').focus();
        await userEvent.keyboard('{Escape}');
        expect(onClose).not.toHaveBeenCalled();
        expect(screen.getByRole('status')).toHaveTextContent('Saved 12:41');
        expect(screen.queryByRole('button', { name: 'Edit' })).toBeNull();
        expect(screen.queryByRole('button', { name: 'Download' })).toBeNull();
        await userEvent.click(screen.getByRole('button', { name: 'Done' }));
        expect(onDone).toHaveBeenCalledTimes(1);
        expect(onClose).not.toHaveBeenCalled();
    });

    it('Close with unsaved changes asks first; with none it closes the whole viewer', async () => {
        const onClose = vi.fn();
        const onDirtyClose = vi.fn();
        const editing = { status: 'Unsaved changes', doneLabel: 'Done', onDone: vi.fn(), onDirtyClose };
        const view = render(<FileViewer {...base} onClose={onClose} editing={{ ...editing, dirty: true }}><p>Editor</p></FileViewer>);
        await userEvent.click(screen.getByRole('button', { name: 'Close' }));
        expect(onDirtyClose).toHaveBeenCalledTimes(1);
        expect(onClose).not.toHaveBeenCalled();
        view.rerender(<FileViewer {...base} onClose={onClose} editing={{ ...editing, dirty: false }}><p>Editor</p></FileViewer>);
        await userEvent.click(screen.getByRole('button', { name: 'Close' }));
        expect(onClose).toHaveBeenCalledTimes(1);
    });

    it('no Edit without the permission: absent, not disabled', () => {
        render(<FileViewer {...base}><p>Content</p></FileViewer>);
        expect(screen.queryByRole('button', { name: 'Edit' })).toBeNull();
    });

    it('arrows move between files, not while a field uses them; each end of the list has no way on', async () => {
        const siblings = set();
        render(<FileViewer {...base} siblings={siblings}><input aria-label="Page" /></FileViewer>);
        await userEvent.keyboard('{ArrowRight}');
        expect(siblings.onNext).toHaveBeenCalledTimes(1);
        await userEvent.keyboard('{ArrowLeft}');
        expect(siblings.onPrevious).toHaveBeenCalledTimes(1);
        screen.getByLabelText('Page').focus();
        await userEvent.keyboard('{ArrowRight}');
        expect(siblings.onNext).toHaveBeenCalledTimes(1);
        expect(screen.getByText('2 of 3')).toBeInTheDocument();
    });

    it('with a modifier the arrows are the browser\'s', () => {
        const siblings = set();
        render(<FileViewer {...base} siblings={siblings}><p>Content</p></FileViewer>);
        fireEvent.keyDown(screen.getByRole('button', { name: 'Close' }), { key: 'ArrowLeft', altKey: true });
        expect(siblings.onPrevious).not.toHaveBeenCalled();
    });

    it("names each arrow's target as its tooltip too, and draws no arrow past either end", () => {
        const { onNext: _gone, ...last } = set({ previousLabel: 'Previous attachment: Receipt-2186.pdf', nextLabel: 'Next attachment: none' });
        render(<FileViewer {...base} siblings={last}><p>Content</p></FileViewer>);
        const previous = screen.getByRole('button', { name: 'Previous attachment: Receipt-2186.pdf' });
        expect(previous).toHaveAttribute('title', 'Previous attachment: Receipt-2186.pdf');
        expect(screen.queryByRole('button', { name: 'Next attachment: none' })).toBeNull();
    });

    it("keeps the next arrow clear of the content's scrollbar", () => {
        expect(css).toMatch(/\.cms-viewer__side--next \{ right: calc\(var\(--cms-space-3\) \+ 20px\); \}/);
    });

    it('the first file offers no previous', () => {
        const { onPrevious: _gone, ...first } = set();
        render(<FileViewer {...base} siblings={first}><p>Content</p></FileViewer>);
        expect(screen.queryByRole('button', { name: 'Previous file' })).toBeNull();
        expect(screen.getByRole('button', { name: 'Next file' })).toBeInTheDocument();
    });

    it('a swipe moves between files; a short one, a scroll and a second finger do not', () => {
        const siblings = set();
        render(<FileViewer {...base} siblings={siblings}><p>Content</p></FileViewer>);
        const content = document.querySelector('.cms-viewer__content')!;
        const swipe = (from: number[], to: number[], fingers = 1) => {
            const touch = (at: number[]) => ({ clientX: at[0], clientY: at[1] });
            fireEvent.touchStart(content, { touches: Array.from({ length: fingers }, () => touch(from)) });
            fireEvent.touchEnd(content, { changedTouches: [touch(to)] });
        };
        swipe([200, 100], [100, 110]);
        expect(siblings.onNext).toHaveBeenCalledTimes(1);
        swipe([100, 100], [200, 100]);
        expect(siblings.onPrevious).toHaveBeenCalledTimes(1);
        swipe([200, 100], [170, 100]);
        swipe([200, 100], [100, 300]);
        swipe([200, 100], [100, 100], 2);
        expect(siblings.onNext).toHaveBeenCalledTimes(1);
    });

    it('Tab wraps within what is drawn: a control hidden at this width does not let focus out', () => {
        vi.spyOn(HTMLElement.prototype, 'getClientRects').mockImplementation(function (this: HTMLElement) {
            return (this.closest('.cms-viewer__more') !== null ? [] : [{}]) as unknown as DOMRectList;
        });
        render(<FileViewer {...base} actions={actions}><p>Content</p></FileViewer>);
        const last = screen.getAllByRole('button', { name: 'Open separately' })[0]!;
        last.focus();
        const notWrapped = !fireEvent.keyDown(last, { key: 'Tab' });
        expect(notWrapped).toBe(true);
        expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Close' }));
        screen.getByRole('button', { name: 'Close' }).focus();
        fireEvent.keyDown(document.activeElement!, { key: 'Tab', shiftKey: true });
        expect(document.activeElement).toBe(last);
    });

    it('a change of file is said politely', () => {
        const view = render(<FileViewer {...base} siblings={set()}><p>Content</p></FileViewer>);
        expect(screen.getByText('report.pdf, 2 of 3')).toHaveAttribute('role', 'status');
        view.rerender(<FileViewer {...base} name="next.pdf" siblings={set({ position: '3 of 3' })}><p>Content</p></FileViewer>);
        expect(screen.getByText('next.pdf, 3 of 3')).toHaveAttribute('role', 'status');
    });

    it('a single file says nothing of a set', () => {
        render(<FileViewer {...base}><p>Content</p></FileViewer>);
        expect(screen.queryByRole('status')).toBeNull();
    });

    it('an adapter that has taken the gesture keeps its swipe', () => {
        const siblings = set();
        render(<FileViewer {...base} siblings={siblings}><div data-viewer-gestures="" data-testid="picture">Picture</div></FileViewer>);
        const picture = screen.getByTestId('picture');
        fireEvent.touchStart(picture, { touches: [{ clientX: 200, clientY: 100 }] });
        fireEvent.touchEnd(picture, { changedTouches: [{ clientX: 100, clientY: 100 }] });
        expect(siblings.onNext).not.toHaveBeenCalled();
    });

    it('plus, minus and 0 zoom while viewing; not in a field, and not while editing', () => {
        const onZoom = vi.fn();
        const view = render(<FileViewer {...base} onZoom={onZoom}><input aria-label="Page" /></FileViewer>);
        const close = screen.getByRole('button', { name: 'Close' });
        fireEvent.keyDown(close, { key: '+' });
        fireEvent.keyDown(close, { key: '=' });
        fireEvent.keyDown(close, { key: '-' });
        fireEvent.keyDown(close, { key: '0' });
        expect(onZoom.mock.calls.map((call) => call[0])).toEqual(['in', 'in', 'out', 'reset']);
        fireEvent.keyDown(close, { key: '-', ctrlKey: true });
        fireEvent.keyDown(close, { key: '0', metaKey: true });
        expect(onZoom).toHaveBeenCalledTimes(4);
        fireEvent.keyDown(screen.getByRole('textbox', { name: 'Page' }), { key: '-' });
        expect(onZoom).toHaveBeenCalledTimes(4);
        view.rerender(<FileViewer {...base} onZoom={onZoom} editing={{ status: 'Saved', doneLabel: 'Done', onDone: vi.fn(), onDirtyClose: vi.fn() }}><p>Editor</p></FileViewer>);
        fireEvent.keyDown(screen.getByRole('button', { name: 'Close' }), { key: '+' });
        expect(onZoom).toHaveBeenCalledTimes(4);
    });

    it('loading, error and no-preview: the state component inside the content, the top bar staying', async () => {
        const download = vi.fn();
        const retry = vi.fn();
        const actions = [{ label: 'Download', icon: null, onSelect: download }];
        const view = render(<FileViewer {...base} actions={actions} state={{ kind: 'loading', title: 'Opening report.pdf' }}><p>Content</p></FileViewer>);
        const content = () => document.querySelector('.cms-viewer__content')!;
        expect(content().querySelector('.cms-state--page')).not.toBeNull();
        expect(screen.queryByText('Content')).toBeNull();
        expect(screen.getByRole('button', { name: 'Close' })).toBeInTheDocument();
        expect(screen.getAllByRole('button', { name: 'Download' }).length).toBeGreaterThan(0);

        view.rerender(<FileViewer {...base} actions={actions} state={{ kind: 'error', title: 'The file could not be read.', retry: { label: 'Try again', onRetry: retry } }}><p>Content</p></FileViewer>);
        expect(content()).toHaveTextContent('The file could not be read.');
        await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
        expect(retry).toHaveBeenCalledTimes(1);
        // Gone or refused: the server's words, and nothing to try again.
        view.rerender(<FileViewer {...base} actions={actions} state={{ kind: 'error', title: 'This file was deleted.' }}><p>Content</p></FileViewer>);
        expect(content().querySelector('button')).toBeNull();

        view.rerender(<FileViewer {...base} actions={actions} state={{ kind: 'no-preview', title: 'No preview for this file', download: { label: 'Download', onDownload: download } }}><p>Content</p></FileViewer>);
        expect(content().querySelector('.cms-state--empty')).not.toBeNull();
        await userEvent.click(within(content() as HTMLElement).getByRole('button', { name: 'Download' }));
        expect(download).toHaveBeenCalledTimes(1);

        view.rerender(<FileViewer {...base} actions={actions}><p>Content</p></FileViewer>);
        expect(screen.getByText('Content')).toBeInTheDocument();
    });

    it('editing-conflict: asks to overwrite or keep both above the editor, and saves nothing on its own', async () => {
        const onOverwrite = vi.fn();
        const onKeepBoth = vi.fn();
        const onDone = vi.fn();
        const editing = { status: 'Saved', doneLabel: 'Done', onDone, onDirtyClose: () => undefined };
        const view = render(<FileViewer {...base} editing={editing}><p>Editor</p></FileViewer>);
        expect(screen.queryByRole('alert')).toBeNull();
        view.rerender(
            <FileViewer {...base} editing={{ ...editing, conflict: { message: 'Someone changed this file while you were editing.', overwriteLabel: 'Overwrite', onOverwrite, keepBothLabel: 'Keep both', onKeepBoth } }}>
                <p>Editor</p>
            </FileViewer>,
        );
        const question = screen.getByRole('alert');
        expect(question).toHaveTextContent('Someone changed this file while you were editing.');
        expect(question.closest('.cms-viewer__content')).not.toBeNull();
        expect(question.compareDocumentPosition(screen.getByText('Editor')) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
        expect(onOverwrite).not.toHaveBeenCalled();
        expect(onKeepBoth).not.toHaveBeenCalled();
        await userEvent.click(within(question).getByRole('button', { name: 'Keep both' }));
        expect(onKeepBoth).toHaveBeenCalledTimes(1);
        await userEvent.click(within(question).getByRole('button', { name: 'Overwrite' }));
        expect(onOverwrite).toHaveBeenCalledTimes(1);
        expect(onDone).not.toHaveBeenCalled();
    });

    it('with-thumbnails: the pages stand beside the file, not over it, and go while editing', () => {
        const view = render(<FileViewer {...base} thumbnails={<ol><li>Page 1</li></ol>}><p>Content</p></FileViewer>);
        const rail = document.querySelector('.cms-viewer__thumbnails')!;
        expect(rail).toHaveTextContent('Page 1');
        expect(rail.closest('.cms-viewer__content')).toBeNull();
        expect(rail.nextElementSibling).toHaveClass('cms-viewer__content');
        view.rerender(<FileViewer {...base} thumbnails={<ol><li>Page 1</li></ol>} editing={{ status: 'Saved', doneLabel: 'Done', onDone: () => undefined, onDirtyClose: () => undefined }}><p>Content</p></FileViewer>);
        expect(document.querySelector('.cms-viewer__thumbnails')).toBeNull();
    });

    it('the strip takes its own row above the viewer bar, not a place over the file', () => {
        render(<FileViewer {...base} siblings={set()} strip={<span>Files</span>} bar={<span>Bar</span>}><p>Content</p></FileViewer>);
        const strip = document.querySelector('.cms-viewer__strip')!;
        expect(strip.closest('.cms-viewer__content')).toBeNull();
        expect(strip.nextElementSibling).toBe(document.querySelector('.cms-viewer__bar'));
    });

    it('the menu holds the actions, and Escape closes it before the viewer', async () => {
        const onClose = vi.fn();
        const pick = vi.fn();
        render(<FileViewer {...base} onClose={onClose} actions={[{ label: 'Print', icon: null, onSelect: pick }]}><p>Content</p></FileViewer>);
        await userEvent.click(screen.getByRole('button', { name: 'More' }));
        expect(screen.getAllByRole('button', { name: 'Print' })).toHaveLength(2);
        await userEvent.keyboard('{Escape}');
        expect(onClose).not.toHaveBeenCalled();
        expect(screen.getAllByRole('button', { name: 'Print' })).toHaveLength(1);
        await userEvent.click(screen.getByRole('button', { name: 'More' }));
        await userEvent.click(screen.getAllByRole('button', { name: 'Print' })[1]!);
        expect(pick).toHaveBeenCalledTimes(1);
    });

    it('names the file alone in its top bar: no type badge before the name, even when a host still passes one', async () => {
        render(<FileViewer {...base}><p>Content</p></FileViewer>);
        const top = document.querySelector('.cms-viewer__top')!;
        expect(top.querySelector('.cms-viewer__badge')).toBeNull();
        expect(top.textContent).not.toContain('PDF');
        expect(screen.getByRole('heading', { name: 'report.pdf' })).toBeInTheDocument();
    });
});
