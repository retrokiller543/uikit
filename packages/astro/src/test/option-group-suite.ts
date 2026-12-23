// Shared by the RadioGroup and CheckboxGroup tests; excluded from the package. `describeOptionGroup`
// registers the cases both components must pass, and each test file adds its component's own.
import { expectContract } from '@tosic/uikit-contract/testing';
import { expect, test } from 'vitest';
import OptionText from './fixtures/OptionText.astro';
import { expectForwarded } from './expect.js';
import { render, renderRoot, type Component } from './render.js';
import { texts } from './text.js';

/** The component under test. */
export type OptionGroupSubject = {
	component: Component;
	/** Its name, as error messages give it. */
	name: 'RadioGroup' | 'CheckboxGroup';
	/** Its contract, whose name also prefixes its parts. */
	contract: 'radio-group' | 'checkbox-group';
	/** The type of its native inputs. */
	type: 'radio' | 'checkbox';
	/** The `value` prop that selects the one option with this value. */
	value: (option: string) => string | string[];
};

/** The options every case renders, unless it says otherwise. */
const options = [
	{ value: 'usd', label: 'US dollar', description: 'Settles today' },
	{ value: 'gbp', label: 'Pound' },
	{ value: 'eur', label: 'Euro', disabled: true }
];

/** Whether each of the elements has the attribute. */
export const having = (elements: Element[], attribute: string): boolean[] =>
	elements.map((element) => element.hasAttribute(attribute));

/**
 * Registers the shared cases of the subject. Returns `renderGroup`, which renders the group and
 * gives it with its inputs and the divs around them, for the component's own cases.
 */
export function describeOptionGroup({
	component,
	name,
	contract,
	type,
	value
}: OptionGroupSubject) {
	async function renderGroup(props: Record<string, unknown> = {}, slots?: Record<string, string>) {
		const root = await renderRoot(component, {
			slots,
			props: { legend: 'Currency', name: 'currency', options, ...props }
		});
		const inputs = [...root.querySelectorAll('input')];
		const items = [...root.querySelectorAll(`[data-ui-${contract}-option]`)];

		return { root, inputs, items };
	}

	test('renders a fieldset named by its legend with a native input per option', async () => {
		const { root, inputs } = await renderGroup();
		const labels = [...root.querySelectorAll(`[data-ui-${contract}-label]`)];

		expect(root.localName).toBe('fieldset');
		expect(texts(root.querySelectorAll(`legend[data-ui-${contract}-legend]`))).toEqual([
			'Currency'
		]);
		expect(inputs.map((input) => input.getAttribute('type'))).toEqual([type, type, type]);
		expect(inputs.map((input) => input.getAttribute('name'))).toEqual([
			'currency',
			'currency',
			'currency'
		]);
		expect(inputs.map((input) => input.getAttribute('value'))).toEqual(['usd', 'gbp', 'eur']);
		expect(labels.map((label) => label.getAttribute('for'))).toEqual(
			inputs.map((input) => input.id)
		);
		expect(new Set(inputs.map((input) => input.id)).size).toBe(3);
		expect(texts(labels)).toEqual(['US dollar', 'Pound', 'Euro']);
		expect(having(inputs, 'checked')).toEqual([false, false, false]);
		expect(having(inputs, 'required')).toEqual([false, false, false]);
		expect(root.querySelector('[data-state]')).toBeNull();
		expectContract(root, contract);
	});

	test('checks the initial value and nothing else', async () => {
		const { inputs } = await renderGroup({ value: value('gbp') });

		expect(having(inputs, 'checked')).toEqual([false, true, false]);
	});

	test('describes only the inputs whose option has a description', async () => {
		const { root, inputs } = await renderGroup();
		const description = root.querySelector(`[data-ui-${contract}-description]`)!;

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
		expectContract(all.root, contract);
	});

	test('ties the fieldset and the inputs to a form elsewhere', async () => {
		const { root, inputs } = await renderGroup({ form: 'settings' });

		expect([root, ...inputs].map((element) => element.getAttribute('form'))).toEqual(
			Array(4).fill('settings')
		);
	});

	test('fills the labels with the option template', async () => {
		const { root } = await renderGroup({ option: OptionText, value: value('gbp') });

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
		expectContract(root, contract);
	});

	test('forwards class and attributes to the fieldset and leaves slot out', async () => {
		await expectForwarded(component, { props: { legend: 'Currency', options } });
	});

	test('throws without a legend, for content between its tags and for bad values', async () => {
		await expect(renderGroup({ legend: undefined })).rejects.toThrow(
			`${name}: "legend" is required.`
		);
		await expect(renderGroup({}, { default: '<input>' })).rejects.toThrow(`${name}: pass`);
		await expect(
			render(component, { props: { legend: 'A', options: [{ value: ' ', label: 'Blank' }] } })
		).rejects.toThrow(`A ${name} option needs a non-empty value.`);
		await expect(renderGroup({ options: [options[0], options[0]] })).rejects.toThrow(
			`${name} option value "usd" is not unique.`
		);
	});

	return renderGroup;
}
