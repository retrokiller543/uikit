import { expect, test } from 'vitest';
import type { MenuEntry, MenuProps } from './types.js';

type Action = { value: string; label: string; shortcut: string };

const items = [
	{ value: 'copy', label: 'Copy', shortcut: 'Ctrl+C' },
	{ type: 'separator' },
	{ type: 'group', label: 'More', items: [{ value: 'paste', label: 'Paste', shortcut: 'Ctrl+V' }] }
] satisfies MenuEntry<Action>[];
const trigger = (() => {}) as unknown as MenuProps['trigger'];

test('entries are items, separators or groups of items', () => {
	const nested = { type: 'group', label: 'B', items: [] } as const;

	// @ts-expect-error A group holds items, not other groups.
	const group: MenuEntry = { type: 'group', label: 'A', items: [nested] };
	// @ts-expect-error An item needs a label.
	const unlabelled: MenuEntry = { value: 'a' };
	// @ts-expect-error A separator is not an item and has no label.
	const separator: MenuEntry = { type: 'separator', label: 'A' };

	expect([group, unlabelled, separator]).toHaveLength(3);
	expect(items).toHaveLength(3);
});

test('items own the structure, so children cannot be composed', () => {
	const props = { trigger, items } satisfies MenuProps<Action>;

	// @ts-expect-error The id is text.
	({ trigger, items, id: null }) satisfies MenuProps;
	// @ts-expect-error Manual composition is not available.
	({ trigger, items, children: () => {} }) satisfies MenuProps;
	// @ts-expect-error The role is fixed.
	({ trigger, items, role: 'listbox' }) satisfies MenuProps;

	expect(props.items).toBe(items);
});
