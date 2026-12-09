import { expect, test } from 'vitest';
import type { OptionCardProps } from './types.js';

test('selected and defaultSelected are mutually exclusive', () => {
	const label = (() => {}) as never;
	const base = { type: 'radio', label, body: label } as const;

	const controlled: OptionCardProps = { ...base, selected: true };
	const initial: OptionCardProps = { ...base, defaultSelected: true };
	// @ts-expect-error `selected` and `defaultSelected` cannot be combined
	const both: OptionCardProps = { ...base, selected: true, defaultSelected: true };

	expect([controlled, initial, both]).toHaveLength(3);
});
