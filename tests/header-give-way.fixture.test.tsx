import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import fixture from '../contract/fixtures/header-give-way.json';
import { SectionHeader, type SectionAction } from '../src';

/**
 * The contract's shared fixture (design-tokens contract/fixtures/header-give-way.json): served heads and the row each
 * must draw at each width. Every kit runs it, so the same server data gives the same row in every kit.
 */
interface Part { readonly id: string; readonly icon: boolean; readonly width: number; readonly iconWidth: number; readonly overflow?: number }
interface Expect { readonly room: number; readonly row: readonly string[]; readonly labelled: readonly string[]; readonly titleCut: boolean; readonly menu?: readonly string[] }
interface Case { readonly name: string; readonly title: { readonly width: number }; readonly moreWidth: number; readonly actions: readonly Part[]; readonly primary: Part; readonly expect: readonly Expect[] }

let room = 1000;
let widths: (el: HTMLElement) => number = () => 0;
const realRect = HTMLElement.prototype.getBoundingClientRect;
beforeEach(() => {
    HTMLElement.prototype.getBoundingClientRect = function rect(this: HTMLElement) {
        const width = widths(this);
        return { width, height: 40, top: 0, left: 0, right: width, bottom: 40, x: 0, y: 0, toJSON: () => ({}) } as DOMRect;
    };
    Object.defineProperty(HTMLElement.prototype, 'clientWidth', {
        configurable: true,
        get(this: HTMLElement) {
            return this.dataset['row'] === '1' ? room : 0;
        },
    });
});
afterEach(() => {
    HTMLElement.prototype.getBoundingClientRect = realRect;
    delete (HTMLElement.prototype as { clientWidth?: number }).clientWidth;
});

/** Each measured part as wide as the case says; the title cut only by the header itself. */
function widthsOf(c: Case): (el: HTMLElement) => number {
    const byId = new Map(c.actions.map((a) => [a.id, a]));
    return (el) => {
        const kind = el.dataset['measure'];
        const id = el.dataset['measureId'];
        if (kind === 'title') return c.title.width;
        if (kind === 'more') return c.moreWidth;
        if (kind === 'primary') return c.primary.width;
        if (kind === 'primary-icon') return c.primary.iconWidth;
        const part = id === undefined ? undefined : byId.get(id);
        if (part === undefined) return 0;
        if (kind === 'full') return part.width;
        if (kind === 'icon') return part.iconWidth;
        return 0;
    };
}

const toolbar = () => screen.getByRole('toolbar', { name: 'Head' });
const rowOf = (c: Case) => [...toolbar().querySelectorAll<HTMLElement>('[data-action]')].map((b) => (b.dataset['action'] === 'primary' ? c.primary.id : b.dataset['action']!));
const labelledOf = (c: Case) => [...toolbar().querySelectorAll<HTMLElement>('[data-action]')]
    .filter((b) => b.dataset['action'] !== 'more' && (b.dataset['action'] === 'primary' ? b.textContent !== '' : b.querySelector('.cms-section-header__label') !== null))
    .map((b) => (b.dataset['action'] === 'primary' ? c.primary.id : b.dataset['action']!));

describe('the contract fixture: header-give-way', () => {
    for (const c of fixture.cases as unknown as Case[]) {
        describe(c.name, () => {
            for (const e of c.expect) {
                it(`at ${String(e.room)}px`, async () => {
                    room = e.room;
                    widths = widthsOf(c);
                    const secondary: SectionAction[] = c.actions.map((a) => ({
                        id: a.id, label: a.id, ...(a.icon ? { icon: 'folder' } : {}), ...(a.overflow === undefined ? {} : { overflow: a.overflow }), onPress: () => undefined,
                    }));
                    render(<SectionHeader title="Head" moreLabel="More actions" primary={{ label: c.primary.id, icon: 'plus', onPress: () => undefined }} secondary={secondary} />);
                    expect(rowOf(c)).toEqual(e.row);
                    expect(labelledOf(c)).toEqual(e.labelled);
                    expect(screen.getByRole('heading')).toHaveStyle({ minWidth: e.titleCut ? '64px' : 'max-content' });
                    if (e.menu !== undefined) {
                        await userEvent.click(screen.getByRole('button', { name: 'More actions' }));
                        const items = within(screen.getByRole('menu', { name: 'More actions' })).getAllByRole('menuitem');
                        expect(items.map((m) => m.textContent)).toEqual(e.menu);
                    }
                });
            }
        });
    }
});
