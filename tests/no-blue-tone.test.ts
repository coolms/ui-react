import { describe, expect, it } from 'vitest';

/** Every source the kit draws with, as text: its styles and its components; the vendored token file is design-tokens' own. */
const SOURCES = Object.entries(
    import.meta.glob<string>(['../src/**/*.{css,ts,tsx}', '!../src/tokens/**'], { query: '?raw', import: 'default', eager: true }),
);

/** A use of the blue tokens (--cms-primary, -hover; --cms-info and its tints), not of a token that only starts like one. --cms-active-bg stays: it becomes a neutral tint. */
const BLUE = /--cms-(primary(-hover)?|info(-light|-text|-subtle|-subtle-border)?)(?![\w-])/;

describe('the blue tone', () => {
    it('the pattern finds each blue token, and not a token that only starts like one', () => {
        const uses = ['var(--cms-primary)', 'var(--cms-primary-hover)', 'var(--cms-info)', 'var(--cms-info-light)', 'var(--cms-info-text)', 'var(--cms-info-subtle)', 'var(--cms-info-subtle-border)'];
        expect(uses.every((line) => BLUE.test(line))).toBe(true);
        expect(['var(--cms-primary-action)', 'var(--cms-information)', 'var(--cms-active-bg)', 'var(--cms-accent)'].some((line) => BLUE.test(line))).toBe(false);
    });

    it('is used nowhere: informational states are grey, links and actions take the accent', () => {
        expect(SOURCES.length).toBeGreaterThan(10);
        const found = SOURCES.flatMap(([file, text]) => text.split('\n').flatMap((line, at) => (BLUE.test(line) ? [`${file}:${String(at + 1)}`] : [])));
        expect(found).toEqual([]);
    });
});
