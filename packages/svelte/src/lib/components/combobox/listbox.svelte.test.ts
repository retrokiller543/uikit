import { expect, test } from 'vitest';
import { ListboxModel } from './listbox.svelte.js';

test('a longer search stays on the active option that still matches', () => {
	const listbox = new ListboxModel({
		id: 'listbox',
		options: () => [
			{ value: 'np', label: 'Nepal' },
			{ value: 'nl', label: 'Netherlands' }
		],
		isSelected: () => false
	});

	listbox.typeahead('n');
	expect(listbox.active?.label).toBe('Nepal');

	listbox.typeahead('e');
	expect(listbox.active?.label).toBe('Nepal');

	listbox.destroy();
});
