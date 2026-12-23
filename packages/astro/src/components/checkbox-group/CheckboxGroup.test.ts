import { expectContract } from '@tosic/uikit-contract/testing';
import { expect, test } from 'vitest';
import { describeOptionGroup, having } from '../../test/option-group-suite.js';
import { CheckboxGroup } from './index.js';

const renderGroup = describeOptionGroup({
	component: CheckboxGroup,
	name: 'CheckboxGroup',
	contract: 'checkbox-group',
	type: 'checkbox',
	value: (option) => [option]
});

test('checks several initial values', async () => {
	const { inputs } = await renderGroup({ value: ['usd', 'eur'] });

	expect(having(inputs, 'checked')).toEqual([true, false, true]);
});

test.each([undefined, [], [''], ['sek']])('checks nothing for the value %o', async (value) => {
	const { inputs } = await renderGroup({ value });

	expect(having(inputs, 'checked')).toEqual([false, false, false]);
});

test('leaves "at least one" to its script, marking only the fieldset', async () => {
	const { root, inputs } = await renderGroup({ required: true });

	expect(root.getAttribute('data-required')).toBe('');
	expect(root.hasAttribute('required')).toBe(false);
	expect(having(inputs, 'required')).toEqual([false, false, false]);
	expectContract(root, 'checkbox-group');
});

test('gives the checkboxes no name without one', async () => {
	const { inputs } = await renderGroup({ name: undefined });

	expect(having(inputs, 'name')).toEqual([false, false, false]);
});
