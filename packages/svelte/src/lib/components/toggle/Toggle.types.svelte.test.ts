import type { Snippet } from 'svelte';
import { expect, test } from 'vitest';
import type { ToggleProps, ToggleState } from './types.js';

test('pressed and defaultPressed are exclusive', () => {
	const children = (() => {}) as unknown as Snippet<[ToggleState]>;
	const controlled = { children, pressed: true } satisfies ToggleProps;
	const initial = { children, defaultPressed: true } satisfies ToggleProps;

	// @ts-expect-error A bound toggle cannot also set an initial state.
	({ children, pressed: true, defaultPressed: true }) satisfies ToggleProps;
	// @ts-expect-error aria-pressed follows the pressed state.
	({ children, 'aria-pressed': true }) satisfies ToggleProps;
	// @ts-expect-error The button type is fixed.
	({ children, type: 'submit' }) satisfies ToggleProps;

	expect(controlled.pressed).toBe(true);
	expect(initial.defaultPressed).toBe(true);
});
