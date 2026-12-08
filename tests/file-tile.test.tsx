import { fireEvent, render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { FileTile, extensionLabel } from '../src';
import icons from '../src/components/icons.json';

const pathsOf = (name: keyof typeof icons.icons): string[] =>
    (icons.icons[name].parts as readonly { readonly d?: string }[]).flatMap((part) => (part.d === undefined ? [] : [part.d]));

const drawn = (container: HTMLElement): string[] => [...container.querySelectorAll('svg path')].map((p) => p.getAttribute('d') ?? '');

describe('FileTile', () => {
    it("with no preview, draws its kind's icon and the extension at the foot, and no picture", () => {
        const { container } = render(<FileTile name="Report.Q3.pdf" icon="file-pdf" previewUnavailableLabel="Preview unavailable" />);
        expect(drawn(container)).toEqual(pathsOf('file-pdf'));
        expect(container.querySelector('.cms-file-tile__extension')).toHaveTextContent('PDF');
        expect(container.querySelector('img')).toBeNull();
        expect(container.firstElementChild).not.toHaveAttribute('title');
    });

    it('draws the blank file for an icon id the kit does not hold, and no extension for a name without one', () => {
        const { container } = render(<FileTile name="README" icon="file-hologram" previewUnavailableLabel="Preview unavailable" />);
        expect(drawn(container)).toEqual(pathsOf('file-blank'));
        expect(container.querySelector('.cms-file-tile__extension')).toBeNull();
    });

    it('while its preview is fetched, is a quiet skeleton: no icon, no picture', () => {
        const { container } = render(<FileTile name="beach.jpg" icon="file-image" preview="loading" previewUnavailableLabel="Preview unavailable" />);
        expect(container.firstElementChild).toHaveClass('cms-file-tile--loading');
        expect(container.querySelector('svg')).toBeNull();
        expect(container.querySelector('img')).toBeNull();
    });

    it('draws the preview, a skeleton until the picture has loaded', () => {
        const { container } = render(<FileTile name="beach.jpg" icon="file-image" preview={{ src: 'blob:one' }} previewUnavailableLabel="Preview unavailable" />);
        const img = container.querySelector('img')!;
        expect(img).toHaveAttribute('src', 'blob:one');
        expect(img).toHaveAttribute('alt', 'beach.jpg');
        expect(container.firstElementChild).toHaveClass('cms-file-tile--loading');
        fireEvent.load(img);
        expect(container.firstElementChild).not.toHaveClass('cms-file-tile--loading');
    });

    it('a preview that fails: the icon and extension instead, "Preview unavailable" as the tooltip, the host told once', () => {
        const failed = vi.fn();
        const { container } = render(<FileTile name="beach.jpg" icon="file-image" preview={{ src: 'blob:gone' }} previewUnavailableLabel="Preview unavailable" onPreviewError={failed} />);
        fireEvent.error(container.querySelector('img')!);
        expect(container.querySelector('img')).toBeNull();
        expect(drawn(container)).toEqual(pathsOf('file-image'));
        expect(container.querySelector('.cms-file-tile__extension')).toHaveTextContent('JPG');
        expect(container.firstElementChild).toHaveAttribute('title', 'Preview unavailable');
        expect(container.firstElementChild).not.toHaveClass('cms-file-tile--loading');
        expect(failed).toHaveBeenCalledTimes(1);
        expect(failed).toHaveBeenCalledWith('blob:gone');
    });

    it('a new preview that loads at once is shown: nothing resets it after its load', () => {
        const { container, rerender } = render(<FileTile name="a.png" icon="file-image" preview={{ src: 'blob:one' }} previewUnavailableLabel="Preview unavailable" />);
        fireEvent.load(container.querySelector('img')!);
        rerender(<FileTile name="a.png" icon="file-image" preview={{ src: 'blob:two' }} previewUnavailableLabel="Preview unavailable" />);
        fireEvent.load(container.querySelector('img')!);
        rerender(<FileTile name="a.png" icon="file-image" preview={{ src: 'blob:two' }} previewUnavailableLabel="Preview unavailable" />);
        expect(container.querySelector('img')).toHaveAttribute('src', 'blob:two');
        expect(container.firstElementChild).not.toHaveClass('cms-file-tile--loading');
    });

    it('a new preview after a failed one is tried again', () => {
        const { container, rerender } = render(<FileTile name="a.png" icon="file-image" preview={{ src: 'blob:gone' }} previewUnavailableLabel="Preview unavailable" />);
        fireEvent.error(container.querySelector('img')!);
        rerender(<FileTile name="a.png" icon="file-image" preview={{ src: 'blob:new' }} previewUnavailableLabel="Preview unavailable" />);
        expect(container.querySelector('img')).toHaveAttribute('src', 'blob:new');
        expect(container.firstElementChild).not.toHaveAttribute('title');
    });
});

describe('extensionLabel', () => {
    it("is the name's last extension upper case, and none for a name without one, a dot file or a long tail", () => {
        expect(extensionLabel('plan.final.docx')).toBe('DOCX');
        expect(extensionLabel('README')).toBeNull();
        expect(extensionLabel('.env')).toBeNull();
        expect(extensionLabel('trailing.')).toBeNull();
        expect(extensionLabel('notes.markdown')).toBeNull();
    });
});
