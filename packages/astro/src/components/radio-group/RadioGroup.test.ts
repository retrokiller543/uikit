import { expectContract } from '@tosic/uikit-contract/testing';
import { expect, test } from 'vitest';
import OptionText from '../../test/fixtures/OptionText.astro';
import { expectForwarded } from '../../test/expect.js';
import { render, renderRoot } from '../../test/render.js';
import { texts } from '../../test/text.js';
import { RadioGroup } from './index.js';

const options = [
	{ value: 'usd', label: 'US dollar', description: 'Settles today' },
	{ value: 'gbp', label: 'Pound' },
	{ value: 'eur', label: 'Euro', disabled: true }
];

/** The group, with its inputs and the divs around them. */
async function renderGroup(props: Record<string, unknown> = {}, slots?: Record<string, string>) {
	const root = await renderRoot(RadioGroup, {
		slots,
		props: { legend: 'Currency', name: 'currency', options, ...props }
	});
	const inputs = [...root.querySelectorAll('input')];
	const items = [...root.querySelectorAll('[data-ui-radio-group-option]')];

	return { root, inputs, items };
}

const having = (elements: Element[], attribute: string) =>
	elements.map((element) => element.hasAttribute(attribute));

test('renders a fieldset named by its legend with a native input per option', async () => {
	const { root, inputs } = await renderGroup();
	const labels = [...root.querySelectorAll('[data-ui-radio-group-label]')];

	expect(root.localName).toBe('fieldset');
	expect(texts(root.querySelectorAll('legend[data-ui-radio-group-legend]'))).toEqual(['Currency']);
	expect(inputs.map((input) => input.getAttribute('type'))).toEqual(['radio', 'radio', 'radio']);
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
	expectContract(root, 'radio-group');
});

test('checks the initial value and nothing else', async () => {
	const { inputs } = await renderGroup({ value: 'gbp' });

	expect(having(inputs, 'checked')).toEqual([false, true, false]);
});

test('describes only the inputs whose option has a description', async () => {
	const { root, inputs } = await renderGroup();
	const description = root.querySelector('[data-ui-radio-group-description]')!;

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
	expectContract(all.root, 'radio-group');
});

test('ties the fieldset and the inputs to a form elsewhere', async () => {
	const { root, inputs } = await renderGroup({ form: 'settings' });

	expect([root, ...inputs].map((element) => element.getAttribute('form'))).toEqual(
		Array(4).fill('settings')
	);
});

test('fills the labels with the option template', async () => {
	const { root } = await renderGroup({ option: OptionText, value: 'gbp' });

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
	expectContract(root, 'radio-group');
});

test('forwards class and attributes to the fieldset and leaves slot out', async () => {
	await expectForwarded(RadioGroup, { props: { legend: 'Currency', options } });
});

test('throws without a legend, for content between its tags and for bad values', async () => {
	await expect(renderGroup({ legend: undefined })).rejects.toThrow(
		'RadioGroup: "legend" is required.'
	);
	await expect(renderGroup({}, { default: '<input>' })).rejects.toThrow('RadioGroup: pass');
	await expect(
		render(RadioGroup, { props: { legend: 'A', options: [{ value: ' ', label: 'Blank' }] } })
	).rejects.toThrow('A RadioGroup option needs a non-empty value.');
	await expect(renderGroup({ options: [options[0], options[0]] })).rejects.toThrow(
		'RadioGroup option value "usd" is not unique.'
	);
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
