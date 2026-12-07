import { describe, expect, it } from 'vitest';
import { dashProblem, descriptionsOf, judge, textsOfTsx } from '../tools/check-ui-text.mjs';

describe('no dash as a separator', () => {
    it('finds an em dash, a "--", a hyphen with a space beside it, and an en dash that is not a range', () => {
        expect(dashProblem('Mail — Inbox')).toBe('an em dash');
        expect(dashProblem('Mail—Inbox')).toBe('an em dash');
        expect(dashProblem('Mail -- Inbox')).toBe('a "--"');
        expect(dashProblem('Mail - Inbox')).toBe('a hyphen with a space beside it');
        expect(dashProblem('- Inbox')).toBe('a hyphen with a space beside it');
        expect(dashProblem('Mail – Inbox')).toBe('an en dash that is not a range');
        expect(dashProblem('{first} – {last}')).toBe('an en dash that is not a range');
    });

    it('passes a range, a hyphen inside a word, and text with no dash', () => {
        for (const text of ['Pages 1–5', 'Mon–Fri', '{start}–{end}', 'Sign-in, e-mail and read-only', 'Saved. It opens later.']) expect(dashProblem(text)).toBeNull();
    });
});

describe('what is read', () => {
    it('JSX text and the static strings of the attributes a person reads', () => {
        const texts = textsOfTsx(`export const A = () => <div title="One — two" aria-label="Close" emptyLabel="None" data-x="a - b" className="x -- y">
            Read   this
            <Field placeholder={'Type -- here'} hint={'not read'} label={\`Plain\`} />
        </div>;`);
        expect(texts).toEqual(['One — two', 'Close', 'None', 'Read this', 'Type -- here', 'Plain']);
    });

    it('the kit\'s default words: each value of an exported ..._LABELS set, a template\'s values read as {}', () => {
        const texts = textsOfTsx(`export const CALL_LABELS = { hangUp: 'Hang up \u2014 now', name: (who: string) => \`Call \${who} -- now\`, max: 3 };
            const OTHER = { a: 'x' };`);
        expect(texts).toEqual(['Hang up \u2014 now', 'Call {} -- now']);
    });

    it('never code, CSS or comments: an expression, a style, a class name or a comment are not text', () => {
        const texts = textsOfTsx(`// a - b -- c — d
            const gap = 'var(--cms-space-4)';
            export const A = () => <div style={{ margin: 'calc(1px - 2px)' }} title={gap}>{n - 1} {'a -- b'}</div>;`);
        expect(texts).toEqual([]);
    });
});

describe('strings in code', () => {
    it('a title built from pieces is read piece by piece: with +, as a template, and a separator piece alone', () => {
        const texts = textsOfTsx(`export const A = ({ name }) => <Modal title={'Edit User \u2014 ' + name} />;
            export const B = ({ name }) => <Modal title={\`Edit User \u2014 \${name}\`} />;
            export const heading = (site, file) => site + ' \u2014 ' + file;`);
        expect(texts).toEqual(['Edit User \u2014 ', 'Edit User \u2014 {}', ' \u2014 ']);
        for (const text of texts) expect(dashProblem(text)).toBe('an em dash');
    });

    it('a string outside JSX that reads as words, in a .ts file too', () => {
        expect(textsOfTsx(`export const EMPTY = 'No replies yet \u2014 start the discussion below.';`, 'x.ts')).toEqual(['No replies yet \u2014 start the discussion below.']);
        expect(textsOfTsx(`const OTHER = { a: 'read too -- here' };`, 'x.ts')).toEqual(['read too -- here']);
    });

    it('never machine text, a module path, a type, a property name or a log line', () => {
        const texts = textsOfTsx(`import x from './a b';
            type Kind = 'one two';
            const style = { margin: 'calc(1px - 2px)', gap: 'var(--cms-space-4)' };
            const map = { 'two words': 1 };
            console.warn('this -- is a log line');
            const key = 'mail.thread.empty';`, 'x.ts');
        expect(texts).toEqual([]);
    });
});

describe('the package description', () => {
    it("package.json's description is read; none when it has none", () => {
        expect(descriptionsOf({ description: 'The kit \u2014 for React' })).toEqual(['The kit \u2014 for React']);
        expect(descriptionsOf({ name: 'x' })).toEqual([]);
    });
});

describe('the list may only shrink', () => {
    const entry = 'src/A.tsx\tOne — two';

    it('a breaking text not on the list is found, naming where', () => {
        expect(judge([entry], [], null)).toEqual([expect.stringContaining('src/A.tsx: One — two: uses a dash as a separator (an em dash)')]);
    });

    it('a listed text that no longer breaks, or is gone, is found as stale', () => {
        expect(judge([], [entry], null)).toEqual([expect.stringContaining('stale entry')]);
    });

    it('with a base, an entry not on the base\'s list is found as added; a base with no list passes', () => {
        expect(judge([entry], [entry], [])).toEqual([expect.stringContaining('added since the base')]);
        expect(judge([entry], [entry], [entry])).toEqual([]);
        expect(judge([entry], [entry], null)).toEqual([]);
    });
});
