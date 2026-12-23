import { expectContract } from '@tosic/uikit-contract/testing';
import { expect, test } from 'vitest';
import OptionText from '../../test/fixtures/OptionText.astro';
import { expectForwarded } from '../../test/expect.js';
import { render, renderRoot } from '../../test/render.js';
import { texts } from '../../test/text.js';
import { CheckboxGroup } from './index.js';

const options = [
	{ value: 'usd', label: 'US dollar', description: 'Settles today' },
	{ value: 'gbp', label: 'Pound' },
	{ value: 'eur', label: 'Euro', disabled: true }
];

/** The group, with its inputs and the divs around them. */
async function renderGroup(props: Record<string, unknown> = {}, slots?: Record<string, string>) {
	const root = await renderRoot(CheckboxGroup, {
		slots,
		props: { legend: 'Currency', name: 'currency', options, ...props }
	});
	const inputs = [...root.querySelectorAll('input')];
	const items = [...root.querySelectorAll('[data-ui-checkbox-group-option]')];

	return { root, inputs, items };
}

const having = (elements: Element[], attribute: string) =>
	elements.map((element) => element.hasAttribute(attribute));

test('renders a fieldset named by its legend with a native input per option', async () => {
	const { root, inputs } = await renderGroup();
	const labels = [...root.querySelectorAll('[data-ui-checkbox-group-label]')];

	expect(root.localName).toBe('fieldset');
	expect(texts(root.querySelectorAll('legend[data-ui-checkbox-group-legend]'))).toEqual([
		'Currency'
	]);
	expect(inputs.map((input) => input.getAttribute('type'))).toEqual([
		'checkbox',
		'checkbox',
		'checkbox'
	]);
	expect(inputs.map((input) => input.getAttribute('name'))).toEqual([
		'currency',
		'currency',
		'currency'
	]);
	expect(inputs.map((input) => input.getAttribute('value'))).toEqual(['usd', 'gbp', 'eur']);
	expect(labels.map((label) => label.getAttribute('for'))).toEqual(inputs.map((input) => input.id));
	expect(new Set(inputs.map((input) => input.id)).size).toBe(3);
	expect(texts(labels)).toEqual(['US dollar', 'Pound', 'Euro']);
	expect(having(inputs, 'checked')).toEqual([false, false, false]);
	expect(having(inputs, 'required')).toEqual([false, false, false]);
	expect(root.querySelector('[data-state]')).toBeNull();
	expectContract(root, 'checkbox-group');
});

test('checks the initial value and nothing else', async () => {
	const { inputs } = await renderGroup({ value: ['gbp'] });

	expect(having(inputs, 'checked')).toEqual([false, true, false]);
});

test('describes only the inputs whose option has a description', async () => {
	const { root, inputs } = await renderGroup();
	const description = root.querySelector('[data-ui-checkbox-group-description]')!;

	expect(texts([description])).toEqual(['Settles today']);
	expect(description.closest('label')).toBeNull();
	expect(inputs.map((input) => input.getAttribute('aria-describedby'))).toEqual([
		description.id,
		null,
		null
	]);
});

test('disables one option, or all of them with the group', async () => {
	const one = await renderGroup();
	const all = await renderGroup({ disabled: true });

	expect(having(one.inputs, 'disabled')).toEqual([false, false, true]);
	expect(having(one.items, 'data-disabled')).toEqual([false, false, true]);
	expect(one.root.hasAttribute('data-disabled')).toBe(false);
	expect(having(all.inputs, 'disabled')).toEqual([true, true, true]);
	expect(having(all.items, 'data-disabled')).toEqual([true, true, true]);
	expect(all.root.hasAttribute('disabled')).toBe(true);
	expect(all.root.getAttribute('data-disabled')).toBe('');
	expectContract(all.root, 'checkbox-group');
});

test('ties the fieldset and the inputs to a form elsewhere', async () => {
	const { root, inputs } = await renderGroup({ form: 'settings' });

	expect([root, ...inputs].map((element) => element.getAttribute('form'))).toEqual(
		Array(4).fill('settings')
	);
});

test('fills the labels with the option template', async () => {
	const { root } = await renderGroup({ option: OptionText, value: ['gbp'] });

	expect(texts(root.querySelectorAll('label > b'))).toEqual([
		'usd|US dollar|false|false',
		'gbp|Pound|true|false',
		'eur|Euro|false|true'
	]);
});

test('takes a legend with phrasing content from the slot', async () => {
	const { root } = await renderGroup({ legend: undefined }, { legend: '<em>Currency</em>' });

	expect(root.querySelector('legend > em')?.textContent).toBe('Currency');
});

test('renders an empty group without options', async () => {
	const { root, inputs } = await renderGroup({ options: [] });

	expect(inputs).toEqual([]);
	expectContract(root, 'checkbox-group');
});

test('forwards class and attributes to the fieldset and leaves slot out', async () => {
	await expectForwarded(CheckboxGroup, { props: { legend: 'Currency', options } });
});

test('throws without a legend, for content between its tags and for bad values', async () => {
	await expect(renderGroup({ legend: undefined })).rejects.toThrow(
		'CheckboxGroup: "legend" is required.'
	);
	await expect(renderGroup({}, { default: '<input>' })).rejects.toThrow('CheckboxGroup: pass');
	await expect(
		render(CheckboxGroup, { props: { legend: 'A', options: [{ value: ' ', label: 'Blank' }] } })
	).rejects.toThrow('A CheckboxGroup option needs a non-empty value.');
	await expect(renderGroup({ options: [options[0], options[0]] })).rejects.toThrow(
		'CheckboxGroup option value "usd" is not unique.'
	);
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
