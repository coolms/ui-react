import { describe, expect, it } from 'vitest';
import css from '../src/kit.css?raw';

// Every rule of the stylesheet that speaks of the message input with the focus, as its selector and what it sets.
const rules = [...css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)]
    .map(([, selector, body]) => [selector!.trim(), body!.trim()] as const)
    .filter(([selector]) => /cms-composer__input[^ ,)]*:focus/.test(selector));

describe('the message input with the focus', () => {
    it('shows it by its edge, in a reply by the box\'s, and draws no ring', () => {
        expect(rules).toEqual([
            ['.cms-composer__input:focus', 'border-color: var(--cms-border-input-focus); outline: 2px solid transparent;'],
            // A caller's own field: the box shows it for what is inside.
            ['.cms-composer__input--own:focus-within', 'border-color: var(--cms-border-input-focus); outline: 2px solid transparent;'],
            ['.cms-composer--reply .cms-composer__input:focus', 'border-color: transparent;'],
            ['.cms-composer--reply:has(.cms-composer__input:focus)', 'border-color: var(--cms-border-input-focus);'],
        ]);
    });

    it('has the input\'s resting edge at rest, at the same width, so nothing moves', () => {
        expect(css).toMatch(/\n\.cms-composer__input \{[^}]*border: 1px solid var\(--cms-border-input\);/);
        expect(css).toMatch(/\n\.cms-composer--reply \{[^}]*border: 1px solid var\(--cms-border-input\);/);
    });
});
