import { expectContract } from '@tosic/uikit-contract/testing';
import { expect, test } from 'vitest';
import { render, renderRoot } from '../../test/render.js';
import { texts } from '../../test/text.js';
import { Checkbox } from './index.js';

async function renderCheckbox(props: Record<string, unknown> = {}, slots?: Record<string, string>) {
	const root = await renderRoot(Checkbox, { slots, props: { label: 'Accept', ...props } });

	return { root, input: root.querySelector('input')! };
}

test('renders an unchecked native checkbox named by its label, without data-state', async () => {
	const { root, input } = await renderCheckbox();
	const label = root.querySelector('[data-ui-checkbox-label]')!;

	expect(input.getAttribute('type')).toBe('checkbox');
	expect(input.hasAttribute('data-ui-checkbox-control')).toBe(true);
	expect(input.id).toMatch(/^ui-checkbox-\d+-control$/);
	expect(label.getAttribute('for')).toBe(input.id);
	expect(texts([label])).toEqual(['Accept']);
	expect(input.hasAttribute('checked')).toBe(false);
	expect(input.hasAttribute('data-indeterminate')).toBe(false);
	expect(input.hasAttribute('aria-describedby')).toBe(false);
	expect(root.querySelector('[data-state]')).toBeNull();
	expect(root.hasAttribute('data-state')).toBe(false);
	expect(root.hasAttribute('class')).toBe(false);
	expectContract(root, 'checkbox');
});

test('renders the initial checked and indeterminate state on the input', async () => {
	const { root, input } = await renderCheckbox({ checked: true, indeterminate: true });

	expect(input.hasAttribute('checked')).toBe(true);
	expect(input.getAttribute('data-indeterminate')).toBe('');
	expect(input.hasAttribute('indeterminate')).toBe(false);
	expectContract(root, 'checkbox');
});

test.each([
	[0, '0'],
	['', ''],
	['yes', 'yes'],
	[undefined, null]
])('writes the value %o as %o', async (value, expected) => {
	const { input } = await renderCheckbox({ value });

	expect(input.getAttribute('value')).toBe(expected);
});

test('merges its description with the ids passed in', async () => {
	const { root, input } = await renderCheckbox({
		description: 'Needed to continue.',
		'aria-describedby': 'terms'
	});
	const description = root.querySelector('[data-ui-checkbox-description]')!;

	expect(texts([description])).toEqual(['Needed to continue.']);
	expect(input.getAttribute('aria-describedby')).toBe(`terms ${description.id}`);
	expectContract(root, 'checkbox');
});

test('takes label and description with phrasing content from slots', async () => {
	const { root } = await renderCheckbox(
		{ label: undefined },
		{ label: 'Accept <em>all</em>', description: '<a href="#terms">Terms</a>' }
	);

	expect(root.querySelector('label > em')?.textContent).toBe('all');
	expect(root.querySelector('[data-ui-checkbox-description] > a')?.textContent).toBe('Terms');
});

test('sends class to the root and every other attribute to the input', async () => {
	const { root, input } = await renderCheckbox({
		id: 'terms',
		class: 'custom',
		name: 'terms',
		form: 'signup',
		required: true,
		disabled: true,
		'data-row': '1',
		slot: 'aside'
	});

	expect(root.className).toBe('custom');
	expect(input.hasAttribute('class')).toBe(false);
	expect(input.id).toBe('terms');
	expect(root.querySelector('label')?.getAttribute('for')).toBe('terms');
	expect(input.getAttribute('name')).toBe('terms');
	expect(input.getAttribute('form')).toBe('signup');
	expect(input.hasAttribute('required')).toBe(true);
	expect(input.hasAttribute('disabled')).toBe(true);
	expect(input.getAttribute('data-row')).toBe('1');
	expect(root.getAttribute('data-disabled')).toBe('');
	expect(root.querySelector('[slot]')).toBeNull();
});

test.each([{ 'aria-label': 'Select row' }, { 'aria-labelledby': 'name' }])(
	'needs no label when named with %o',
	async (name) => {
		const { root } = await renderCheckbox({ label: undefined, ...name });

		expect(root.querySelector('label')).toBeNull();
		expectContract(root, 'checkbox');
	}
);

test.each([{ label: undefined }, { label: ' ' }, { label: undefined, 'aria-label': ' ' }])(
	'throws without a name: %o',
	async (props) => {
		await expect(renderCheckbox(props)).rejects.toThrow('Checkbox: "label" is required');
	}
);

test('throws for content between its tags and for a label given twice', async () => {
	await expect(renderCheckbox({}, { default: 'Accept' })).rejects.toThrow(
		'Checkbox: pass the label as the "label" prop or slot, not between its tags.'
	);
	await expect(render(Checkbox, { props: { label: 'A' }, slots: { label: 'B' } })).rejects.toThrow(
		'Checkbox: pass "label" as a prop or as a slot, not both.'
	);
});
