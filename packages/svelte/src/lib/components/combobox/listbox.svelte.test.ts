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

const options = [
	{ value: 'a', label: 'Alpha' },
	{ value: 'b', label: 'Beta', disabled: true },
	{ value: 'c', label: 'Gamma' }
];

function listbox(wrap?: boolean): ListboxModel {
	return new ListboxModel({ id: 'listbox', options: () => options, isSelected: () => false, wrap });
}

test('with wrap, a step past an end continues at the other end and skips disabled options', () => {
	const model = listbox(true);

	model.last();
	model.move(1);
	expect(model.active?.value).toBe('a');
	model.move(-1);
	expect(model.active?.value).toBe('c');
	model.move(1);
	model.move(1);
	expect(model.active?.value).toBe('c');
});

test('without wrap, a step past an end stays on it', () => {
	const model = listbox();

	model.last();
	model.move(1);
	expect(model.active?.value).toBe('c');
	model.first();
	model.move(-1);
	expect(model.active?.value).toBe('a');
});

test('wrap leaves a larger step, such as a page, stopping at the end', () => {
	const model = listbox(true);

	model.last();
	model.move(5);
	expect(model.active?.value).toBe('c');
});

test('with wrap, moving up from the first enabled option wraps past leading disabled ones', () => {
	const model = new ListboxModel({
		id: 'listbox',
		options: () => [
			{ value: 'x', label: 'X', disabled: true },
			{ value: 'y', label: 'Y', disabled: true },
			{ value: 'a', label: 'A' },
			{ value: 'b', label: 'B' },
			{ value: 'c', label: 'C' }
		],
		isSelected: () => false,
		wrap: true
	});

	model.first();
	expect(model.active?.value).toBe('a');
	model.move(-1);
	expect(model.active?.value).toBe('c');
	model.move(1);
	expect(model.active?.value).toBe('a');
});
