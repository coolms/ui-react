import { useState, type ReactNode } from 'react';
import { Icon, iconForFileKind } from './Icon.js';
import { cx } from './internal.js';

/**
 * A file's preview, as far as the host knows it: being fetched, an address to draw (a URL the host made, such as an
 * object URL of bytes it fetched), or none (the kind has no preview, or the file has none yet).
 */
export type FileTilePreview = 'loading' | { readonly src: string } | null;

export interface FileTileProps {
    /** The file's name: the extension label at the tile's foot is read from it, and the picture's description. */
    readonly name: string;
    /** The icon id of the file's kind, from the server's file-kind table (`file-pdf`, `file-image`, ...). */
    readonly icon: string;
    readonly preview?: FileTilePreview;
    /** The tile's side, in pixels. */
    readonly size?: number;
    /** The tooltip of a preview that did not load ("Preview unavailable"): the host's words. */
    readonly previewUnavailableLabel: string;
    /** A preview that did not load: the host logs it. The tile shows the kind's icon instead. */
    readonly onPreviewError?: (src: string) => void;
    readonly className?: string;
}

/** The extension a name ends with, upper case ("PDF"), or null for a name with none. Shown, never used to choose a kind. */
export function extensionLabel(name: string): string | null {
    const dot = name.lastIndexOf('.');
    if (dot <= 0 || dot === name.length - 1) return null;
    const extension = name.slice(dot + 1);
    return extension.length <= 5 ? extension.toUpperCase() : null;
}

/**
 * A file's face: a quiet skeleton while its preview loads; the preview once it has loaded; otherwise (no preview, or
 * one that failed) the icon of the file's kind, centred on a light ground, with the extension at the foot. Never the
 * browser's broken picture and never error text: a preview that fails says "Preview unavailable" as the tile's
 * tooltip, and the host is told so it can log it. Without a preview the tile has no accessible name: the row or card
 * it stands in names the file.
 */
export function FileTile({ name, icon, preview = null, size = 64, previewUnavailableLabel, onPreviewError, className }: FileTileProps): ReactNode {
    const src = preview !== null && preview !== 'loading' ? preview.src : null;
    const [failed, setFailed] = useState<string | null>(null);
    // Each remembers the address it was about, so a new address starts over with no reset to race a fast load.
    const [loaded, setLoaded] = useState<string | null>(null);

    const showing = src !== null && failed !== src;
    const waiting = preview === 'loading' || (showing && loaded !== src);
    const label = extensionLabel(name);
    const iconSize = Math.round(size * (label === null ? 0.5 : 0.42));
    return (
        <span
            className={cx('cms-file-tile', waiting && 'cms-file-tile--loading', className)}
            style={{ width: size, height: size }}
            {...(src !== null && failed === src ? { title: previewUnavailableLabel } : {})}
            data-file-icon={icon}
        >
            {showing ? (
                <img
                    className="cms-file-tile__preview"
                    src={src}
                    alt={name}
                    draggable={false}
                    onLoad={() => setLoaded(src)}
                    onError={() => {
                        setFailed(src);
                        onPreviewError?.(src);
                    }}
                />
            ) : null}
            {!showing && preview !== 'loading' ? (
                <span className="cms-file-tile__face" aria-hidden="true">
                    <Icon name={iconForFileKind(icon)} size={iconSize} />
                    {label !== null ? <span className="cms-file-tile__extension">{label}</span> : null}
                </span>
            ) : null}
        </span>
    );
}
