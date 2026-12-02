import { describe, expect, it } from 'vitest';
import raw from '../src/kit.css?raw';

/** The kit's stylesheet without its comments. */
const css = raw.replace(/\/\*[\s\S]*?\*\//g, '');

/** The rules outside every @media block, and the rules inside the fine-pointer hover query. */
function split(): { top: string; hover: string } {
    const marker = '@media (hover: hover) and (pointer: fine) {';
    let top = '';
    let hover = '';
    let i = 0;
    while (i < css.length) {
        const at = css.indexOf('@media', i);
        if (at < 0) { top += css.slice(i); break; }
        top += css.slice(i, at);
        let depth = 0;
        let j = css.indexOf('{', at);
        for (; j < css.length; j++) {
            if (css[j] === '{') depth++;
            if (css[j] === '}' && --depth === 0) break;
        }
        if (css.startsWith(marker, at)) hover += css.slice(at, j + 1);
        i = j + 1;
    }
    return { top, hover };
}

describe('list rows on a touch screen', () => {
    const { top, hover } = split();
    const rows = ['.cms-list__row', '.cms-mail-row', '.cms-notification__row', '.cms-icon-button', '.cms-screen__back', '.cms-filter-menu', '.cms-pane-toolbar__action'];

    it('no row hovers outside the fine-pointer hover query', () => {
        for (const row of rows) expect(top, row).not.toMatch(new RegExp(`${row.replace('.', '\\.')}[^{]*:hover`));
    });

    it('the hover query tints each row and shows the mail row checkbox', () => {
        for (const row of rows.slice(1, 5)) expect(hover, row).toContain(`${row}:hover {`);
        // A selected list row keeps its fill under the pointer, as it did when hover came before it.
        expect(hover).toContain('.cms-list__row:not(.is-selected):hover {');
        expect(hover).not.toMatch(/\.cms-list__row:hover/);
        // An active filter keeps its own fill under the pointer: the hover rule comes after it, so it names the others only.
        expect(hover).toContain('.cms-filter-menu:not(.cms-filter-menu--active):hover {');
        expect(hover).not.toMatch(/\.cms-filter-menu:hover/);
        expect(hover).toContain('.cms-pane-toolbar__action:not([data-tip-dismissed]):hover > .cms-pane-toolbar__tip { display: block; }');
        // A section header's refused action: its reason on hover with a fine pointer, on keyboard focus and after a press
        // everywhere.
        expect(hover).toContain('.cms-section-header__secondary:not([data-tip-dismissed]):hover > .cms-section-header__tip, .cms-section-header__primary > .cms-button:not([data-tip-dismissed]):hover ~ .cms-section-header__tip { display: block; }');
        const { top } = split();
        expect(top).toContain('.cms-section-header__secondary:not([data-tip-dismissed]):focus-visible > .cms-section-header__tip');
        expect(top).toContain('.cms-section-header__primary > .cms-button:not([data-tip-dismissed])[data-reason-shown] ~ .cms-section-header__tip { display: block; }');
        // The header's reason is placed under the row at its end, by the writing direction, never wider than the row: it
        // stays inside the column however narrow, and the actions themselves are not its box.
        const headerTip = /\.cms-section-header__tip \{([^}]*)\}/.exec(top)?.[1] ?? '';
        expect(headerTip).toContain('inset-inline-end: 0');
        expect(headerTip).toContain('max-width: min(18rem, 100%)');
        expect(headerTip).not.toMatch(/(^|[ ;])right:/);
        expect(top).not.toMatch(/\.cms-section-header__(secondary|primary) \{[^}]*position: relative/);
        // Every rule that shows a drawn tip leaves a dismissed one hidden (WCAG 1.4.13).
        for (const rule of css.match(/[^{}]*__tip[^{}]*\{ display: block; \}/g) ?? []) {
            for (const selector of rule.replace(/\{[\s\S]*$/, '').split(',')) expect(selector).toContain(':not([data-tip-dismissed])');
        }
        // A refused secondary fades its contents, never itself: the reason drawn inside keeps its full contrast.
        expect(top).not.toMatch(/\.cms-section-header__secondary\[aria-disabled="true"\] \{[^}]*opacity/);
        expect(top).toContain('.cms-section-header__secondary[aria-disabled="true"] > :not(.cms-section-header__tip) { opacity: .55; }');
        expect(hover).toMatch(/\.cms-mail-row:hover \.cms-mail-row__check \{ opacity: 1; \}/);
    });

    it('the checkbox shows on keyboard focus, never on focus from a tap', () => {
        expect(css).not.toMatch(/\.cms-mail-row[^{]*:focus-within/);
        expect(top).toMatch(/\.cms-mail-row:is\([^)]*:has\(:focus-visible\)\)\s*\.cms-mail-row__check \{ opacity: 1; \}/);
    });

    it('outside hover, the checkbox shows only while selecting or checked', () => {
        const shown = [...top.matchAll(/([^{}]*)\.cms-mail-row__check \{ opacity: 1; \}/g)].map((m) => (m[1] ?? '').trim());
        expect(shown).toEqual(['.cms-mail-row:is(.is-selecting, .is-checked, :has(:focus-visible))']);
    });
});
