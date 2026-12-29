import { describe, expect, it } from 'vitest';
import css from '../src/kit.css?raw';

/** The stylesheet's rules for an action of the pane toolbar that is off, comments left out. */
const rules = [...css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)]
    .map(([, head, body]) => ({ head: (head ?? '').trim(), body: (body ?? '').trim() }))
    .filter((r) => r.head.startsWith(".cms-pane-toolbar__action") && r.head.includes("[aria-disabled='true']"));

describe('an action of the pane toolbar that is off', () => {
    it('is faded whatever its colour, a destructive one too, and its tooltip is not', () => {
        const faded = rules.filter((r) => /opacity:\s*\.55/.test(r.body) && r.head.includes(':not(.cms-pane-toolbar__action--primary)'));

        expect(faded).toHaveLength(1);
        expect(faded[0]?.head).toMatch(/> :not\(\.cms-pane-toolbar__tip\)$/);
        expect(faded[0]?.head).not.toContain('is-danger');
    });

    it('sets no colour of its own, which a later rule would take back', () => {
        const colours = rules.filter((r) => !r.head.includes('--primary[') && /(^|[\s;])color:/.test(r.body));

        expect(colours).toEqual([]);
    });
});
