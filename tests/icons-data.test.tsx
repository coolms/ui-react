import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import icons from '../src/components/icons.json';
import { BOOTSTRAP_ICONS, FILE_KIND_ICONS, ICON_NAMES, Icon, iconForFileKind, type IconName } from '../src';

// Every name of the IconName type, written out: the data and the type say the same set.
const TYPED: Record<IconName, true> = {
    mail: true, chat: true, phone: true, calendar: true, file: true, image: true, search: true, bell: true, pencil: true, star: true, send: true,
    inbox: true, archive: true, trash: true, paperclip: true, mic: true, speaker: true, 'user-plus': true, 'phone-off': true, video: true, info: true,
    'chevron-down': true, 'chevron-left': true, plus: true, folder: true, check: true, server: true, reply: true, more: true,
    download: true, print: true, 'open-separately': true, important: true, forward: true, refresh: true, 'file-code': true, 'mail-open': true, copy: true, user: true,
    'folder-plus': true, 'folder-x': true, 'user-check': true, 'user-x': true, upload: true, users: true, settings: true, hash: true, funnel: true, eye: true, 'eye-off': true,
    lock: true, smile: true, pin: true, link: true,
    bold: true, italic: true, strikethrough: true, code: true, 'list-bulleted': true, 'list-numbered': true, quote: true,
    'file-blank': true, 'file-pdf': true, 'file-image': true, 'file-archive': true, 'file-audio': true, 'file-video': true, 'file-spreadsheet': true,
    'file-presentation': true, 'file-word': true, 'file-email': true, 'file-template': true,
};

describe('icons.json, the one source of the icons', () => {
    it('holds exactly the icons of the IconName type, and the server names point only at them', () => {
        expect([...ICON_NAMES].sort()).toEqual(Object.keys(TYPED).sort());
        for (const target of Object.values(BOOTSTRAP_ICONS)) expect(ICON_NAMES).toContain(target);
        // An empty pane's icons, by the names the hosts give them.
        expect([BOOTSTRAP_ICONS['inbox'], BOOTSTRAP_ICONS['bell']]).toEqual(['inbox', 'bell']);
        // A read-only folder's lock, a message's React and Pin, by the names the action trees use.
        expect([BOOTSTRAP_ICONS['lock'], BOOTSTRAP_ICONS['lock-fill'], BOOTSTRAP_ICONS['emoji-smile'], BOOTSTRAP_ICONS['pin'], BOOTSTRAP_ICONS['pin-angle']]).toEqual(['lock', 'lock', 'smile', 'pin', 'pin']);
    });

    it("maps every icon id of the server's file-kind table to a kit icon, and an id it does not hold to the blank file", () => {
        // The icon ids the served table uses today, and the rest of the agreed semantic set.
        const served = ['file', 'file-pdf', 'file-image', 'file-archive', 'file-audio', 'file-video', 'file-spreadsheet', 'file-presentation',
            'file-word', 'file-text', 'file-code', 'file-email', 'file-template', 'file-document', 'file-sheet'];
        expect(Object.keys(FILE_KIND_ICONS).sort()).toEqual([...served].sort());
        for (const target of Object.values(FILE_KIND_ICONS)) expect(ICON_NAMES).toContain(target);
        expect(iconForFileKind('file-pdf')).toBe('file-pdf');
        expect(iconForFileKind('file-text')).toBe('file');
        expect(iconForFileKind('file')).toBe('file-blank');
        expect(iconForFileKind('file-hologram')).toBe('file-blank');
        expect(iconForFileKind('toString')).toBe('file-blank');
    });

    it('draws each icon in SVG parts any host can draw: path, rect and circle, with attributes as SVG names them', () => {
        for (const [name, drawing] of Object.entries(icons.icons)) {
            expect(drawing.parts.length, name).toBeGreaterThan(0);
            for (const part of drawing.parts) {
                expect(['path', 'rect', 'circle'], name).toContain(part.tag);
                for (const [key, value] of Object.entries(part)) {
                    expect(key, name).toMatch(/^[a-z]+$/);
                    expect(typeof value, name).toBe('string');
                }
            }
        }
        expect(icons.viewBox).toBe('0 0 24 24');
    });

    it('draws an icon from its data: its parts, and its own stroke where it has one', () => {
        const { container, rerender } = render(<Icon name="settings" />);
        expect(container.querySelectorAll('svg > circle')).toHaveLength(2);
        expect(container.querySelector('svg')).toHaveAttribute('stroke-width', String(icons.stroke.width));
        rerender(<Icon name="more" />);
        expect(container.querySelector('svg')).toHaveAttribute('stroke-width', '3');
    });
});
