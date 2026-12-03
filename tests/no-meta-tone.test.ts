import { readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';

const SRC = join(__dirname, '..', 'src');

/** Every source the kit draws with: its styles and its components; the vendored token file is design-tokens' own. */
function sources(dir: string): string[] {
    return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
        const full = join(dir, entry.name);
        if (entry.isDirectory()) return entry.name === 'tokens' ? [] : sources(full);
        return /\.(css|tsx?)$/.test(entry.name) ? [full] : [];
    });
}

/** A use of the meta tokens (--cms-meta, -subtle, -text), not of a token that only has meta in its name. */
const META = /--cms-meta(-subtle|-text)?(?![\w-])/;

describe('the meta tone', () => {
    it('the pattern finds each meta token, and not a token that only has meta in its name', () => {
        expect(['color: var(--cms-meta);', 'background: var(--cms-meta-subtle);', 'color: var(--cms-meta-text);'].every((line) => META.test(line))).toBe(true);
        expect(['font-size: var(--cms-font-size-meta);', 'color: var(--cms-metadata-x);'].some((line) => META.test(line))).toBe(false);
    });

    it('is used nowhere: each colour has one meaning, and the purple meta tone has none', () => {
        const found = sources(SRC).flatMap((file) =>
            readFileSync(file, 'utf8').split('\n').flatMap((line, at) => (META.test(line) ? [`${relative(SRC, file)}:${String(at + 1)}`] : [])),
        );
        expect(found).toEqual([]);
    });
});
