import { expect, test } from 'vitest';
import type { Snippet } from 'svelte';
import type { DisclosureProps } from './types.js';

const children = (() => undefined) as unknown as Snippet;
const trigger = (() => undefined) as unknown as DisclosureProps['trigger'];
const base = { children, trigger };

const controlled = { ...base, open: true } satisfies DisclosureProps;
const defaults = { ...base, defaultOpen: true, mount: 'open' } satisfies DisclosureProps;

// @ts-expect-error Controlled and default open state are mutually exclusive.
({ ...base, open: true, defaultOpen: false }) satisfies DisclosureProps;
// @ts-expect-error The trigger snippet is required.
({ children }) satisfies DisclosureProps;
// @ts-expect-error Mount is one of two modes.
({ ...base, mount: 'lazy' }) satisfies DisclosureProps;

test('accepts controlled and default state', () => {
	expect(controlled.open).toBe(true);
	expect(defaults.defaultOpen).toBe(true);
});
