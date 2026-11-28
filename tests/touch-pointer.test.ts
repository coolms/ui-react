import { describe, expect, it } from 'vitest';
import raw from '../src/kit.css?raw';

/** The kit's stylesheet without its comments. */
const css = raw.replace(/\/\*[\s\S]*?\*\//g, '');

/** Each @media block's query and its body. */
function mediaBlocks(): { query: string; body: string }[] {
    const blocks: { query: string; body: string }[] = [];
    let i = 0;
    for (;;) {
        const at = css.indexOf('@media', i);
        if (at < 0) return blocks;
        const open = css.indexOf('{', at);
        let depth = 0;
        let j = open;
        for (; j < css.length; j++) {
            if (css[j] === '{') depth++;
            if (css[j] === '}' && --depth === 0) break;
        }
        blocks.push({ query: css.slice(at + 6, open).trim(), body: css.slice(open + 1, j) });
        i = j + 1;
    }
}

/** A row of actions' icon-only buttons: the ones a touch screen enlarges. */
const ROW_BUTTONS = [
    '.cms-section-header__secondary--bare', '.cms-section-header__primary--bare', '.cms-section-header__more',
    '.cms-pane-toolbar__action--bare', '.cms-pane-toolbar__more',
];

describe('touch-size buttons in a row of actions are a coarse pointer\'s, never a narrow window\'s', () => {
    const blocks = mediaBlocks();
    const touch = (body: string, selector: string) =>
        body.split('}').some((rule) => rule.includes(selector) && /min-(width|height):\s*var\(--cms-touch-target-min/.test(rule));

    it('a coarse pointer (a touch screen) gives each of them the touch target, at any width', () => {
        const coarse = blocks.filter((b) => b.query === '(pointer: coarse)');
        for (const selector of ROW_BUTTONS) expect(coarse.some((b) => touch(b.body, selector)), selector).toBe(true);
    });

    it('a narrow window with a fine pointer (a desktop browser) keeps desktop-size buttons: no width query enlarges them', () => {
        const byWidth = blocks.filter((b) => /max-width|min-width/.test(b.query));
        for (const selector of ROW_BUTTONS) for (const b of byWidth) expect(touch(b.body, selector), `${selector} in @media ${b.query}`).toBe(false);
        // Nor does the stylesheet outside every media query.
        let outside = css;
        for (const b of blocks) outside = outside.replace(b.body, '');
        for (const selector of ROW_BUTTONS) expect(touch(outside, selector), selector).toBe(false);
    });
});
