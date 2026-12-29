import { createElement, type ReactNode } from 'react';
import icons from './icons.json' with { type: 'json' };

/**
 * The icons the Workspace draws: one stroke style, 24 units, coloured by the text around them. Their drawings and the
 * server's names for them are icons.json, the one source every host draws them from.
 */
export type IconName =
    | 'mail' | 'chat' | 'phone' | 'calendar' | 'file' | 'image' | 'search' | 'bell' | 'pencil' | 'star' | 'send'
    | 'inbox' | 'archive' | 'trash' | 'paperclip' | 'mic' | 'speaker' | 'user-plus' | 'phone-off' | 'video' | 'info'
    | 'chevron-down' | 'chevron-left' | 'plus' | 'folder' | 'check' | 'server' | 'reply' | 'more'
    | 'download' | 'print' | 'open-separately' | 'important' | 'forward' | 'refresh' | 'file-code' | 'mail-open' | 'copy' | 'user'
    | 'folder-plus' | 'folder-x' | 'user-check' | 'user-x' | 'upload' | 'users' | 'settings' | 'hash' | 'funnel' | 'eye' | 'eye-off'
    | 'lock' | 'smile' | 'pin' | 'link'
    | 'bold' | 'italic' | 'strikethrough' | 'code' | 'list-bulleted' | 'list-numbered' | 'quote'
    | 'file-blank' | 'file-pdf' | 'file-image' | 'file-archive' | 'file-audio' | 'file-video' | 'file-spreadsheet'
    | 'file-presentation' | 'file-word' | 'file-email' | 'file-template';

/** One part of an icon's drawing, in SVG terms: its element and its attributes. */
interface IconPart {
    readonly tag: 'path' | 'rect' | 'circle';
    readonly [attribute: string]: string;
}

/** An icon's drawing: its parts, and its stroke where it is not the set's. */
interface IconDrawing {
    readonly parts: readonly IconPart[];
    readonly strokeWidth?: number;
}

const DRAWINGS = (icons as unknown as { readonly icons: Readonly<Record<IconName, IconDrawing>> }).icons;
const STROKE = (icons as unknown as { readonly stroke: { readonly width: number; readonly linecap: 'round'; readonly linejoin: 'round' } }).stroke;

export interface IconProps {
    readonly name: IconName;
    readonly size?: number;
    /** Only for an icon that stands alone and carries meaning; an icon beside its text is decorative. */
    readonly label?: string;
}

/** An icon from the Workspace's set; decorative unless given a label. */
export function Icon({ name, size = 20, label }: IconProps): ReactNode {
    return (
        <svg
            className="cms-icon"
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={DRAWINGS[name].strokeWidth ?? STROKE.width}
            strokeLinecap={STROKE.linecap}
            strokeLinejoin={STROKE.linejoin}
            focusable={false}
            {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}
        >
            {DRAWINGS[name].parts.map(({ tag, ...attributes }, at) => createElement(tag, { key: at, ...attributes }))}
        </svg>
    );
}

export const ICON_NAMES = Object.keys(DRAWINGS) as readonly IconName[];

/**
 * The server's action icons, named as Bootstrap Icons names them, to the kit's own: the one table that turns a node's
 * icon into what the kit draws. A name not here has no icon: a toolbar shows its action's label alone, and NamedIcon
 * keeps the icon's space empty.
 */
export const BOOTSTRAP_ICONS = (icons as unknown as { readonly bootstrap: Readonly<Record<string, IconName>> }).bootstrap;

/** The kit's icon for a server's (Bootstrap Icons) name; null for a name the table does not hold. */
export function iconForName(name: string): IconName | null {
    return Object.prototype.hasOwnProperty.call(BOOTSTRAP_ICONS, name) ? BOOTSTRAP_ICONS[name]! : null;
}

/**
 * The file-kind table's icon ids (the server's semantic `icon` of each kind: `file-pdf`, `file-image`, ...) to the kit's
 * own: the one table that turns a file's kind into what the kit draws.
 */
export const FILE_KIND_ICONS = Object.fromEntries(
    Object.entries((icons as unknown as { readonly fileKinds: Readonly<Record<string, string>> }).fileKinds).filter(([id]) => id !== '$comment'),
) as Readonly<Record<string, IconName>>;

/** The kit's icon for a file kind's icon id; the blank file for an id the table does not hold. */
export function iconForFileKind(id: string): IconName {
    return Object.prototype.hasOwnProperty.call(FILE_KIND_ICONS, id) ? FILE_KIND_ICONS[id]! : 'file-blank';
}

declare const process: { readonly env: { readonly NODE_ENV?: string } };

/**
 * Whether the host runs outside production, as its bundler states `process.env.NODE_ENV`. A host with no `process` at
 * all, which no bundler replaced, counts as production: the read never throws into a render.
 */
function outsideProduction(): boolean {
    try {
        return process.env.NODE_ENV !== 'production';
    } catch {
        return false;
    }
}

const warned = new Set<string>();

/**
 * A server's icon, by its (Bootstrap Icons) name, at the size a row of items draws them. A name the kit's table does not
 * hold draws an empty space of the same size, so the labels beside it line up, and outside production says so once per
 * name in the console. No name draws nothing.
 */
export function NamedIcon({ name, size = 18 }: { readonly name: string; readonly size?: number }): ReactNode {
    if (name === '') return null;
    const icon = iconForName(name);
    if (icon !== null) return <Icon name={icon} size={size} />;
    if (!warned.has(name) && outsideProduction()) {
        warned.add(name);
        console.warn(`@coolms/ui-react: no icon for the server's icon name "${name}"; its space is kept empty`);
    }
    return <span className="cms-icon cms-icon--blank" style={{ width: size, height: size }} aria-hidden="true" data-icon-name={name} />;
}
