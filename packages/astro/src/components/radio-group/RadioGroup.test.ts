import { expect, test } from 'vitest';
import { describeOptionGroup, having } from '../../test/option-group-suite.js';
import { RadioGroup } from './index.js';

const renderGroup = describeOptionGroup({
	component: RadioGroup,
	name: 'RadioGroup',
	contract: 'radio-group',
	type: 'radio',
	value: (option) => option
});

test.each([undefined, '', 'sek'])('selects nothing for the value %o', async (value) => {
	const { inputs } = await renderGroup({ value });

	expect(having(inputs, 'checked')).toEqual([false, false, false]);
});

test('requires a selection natively', async () => {
	const { inputs } = await renderGroup({ required: true });

	expect(having(inputs, 'required')).toEqual([true, true, true]);
});

test('groups the radios under a generated name without one', async () => {
	const { inputs } = await renderGroup({ name: undefined });
	const names = new Set(inputs.map((input) => input.getAttribute('name')));

	expect([...names]).toEqual([expect.stringMatching(/^ui-radio-group-\d+$/)]);
});

test.each([
	[{ name: undefined, id: 'mine' }, /^mine-name$/],
	[{ name: '', id: 'mine' }, /^mine-name$/],
	[{ name: '' }, /^ui-radio-group-\d+$/]
])('derives a name for the radios from %o', async (props, expected) => {
	const { inputs } = await renderGroup(props);
	const names = new Set(inputs.map((input) => input.getAttribute('name')));

	expect([...names]).toEqual([expect.stringMatching(expected)]);
});
