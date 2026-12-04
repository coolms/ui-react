import { describe, expect, it } from 'vitest';

/**
 * Every source the kit draws with, as text: its styles and its components, and the demo page's own; the vendored token
 * file is design-tokens' own, and the demo's build is made from these.
 */
const SOURCES = Object.entries(
    import.meta.glob<string>(['../src/**/*.{css,ts,tsx}', '!../src/tokens/**', '../demo/**/*.{css,ts,tsx}', '!../demo/dist/**'], { query: '?raw', import: 'default', eager: true }),
);

/** A use of the meta tokens (--cms-meta, -subtle, -text), not of a token that only has meta in its name. */
const META = /--cms-meta(-subtle|-text)?(?![\w-])/;

describe('the meta tone', () => {
    it('the pattern finds each meta token, and not a token that only has meta in its name', () => {
        expect(['color: var(--cms-meta);', 'background: var(--cms-meta-subtle);', 'color: var(--cms-meta-text);'].every((line) => META.test(line))).toBe(true);
        expect(['font-size: var(--cms-font-size-meta);', 'color: var(--cms-metadata-x);'].some((line) => META.test(line))).toBe(false);
    });

    it('is used nowhere: each colour has one meaning, and the purple meta tone has none', () => {
        expect(SOURCES.length).toBeGreaterThan(10);
        expect(SOURCES.some(([file]) => file.startsWith('../demo/'))).toBe(true);
        const found = SOURCES.flatMap(([file, text]) => text.split('\n').flatMap((line, at) => (META.test(line) ? [`${file}:${String(at + 1)}`] : [])));
        expect(found).toEqual([]);
    });
});
