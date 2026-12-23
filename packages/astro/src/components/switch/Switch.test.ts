import { expectContract } from '@tosic/uikit-contract/testing';
import { expect, test } from 'vitest';
import { renderRoot } from '../../test/render.js';
import { texts } from '../../test/text.js';
import { Switch } from './index.js';

async function renderSwitch(props: Record<string, unknown> = {}, slots?: Record<string, string>) {
	const root = await renderRoot(Switch, { slots, props: { label: 'Notify me', ...props } });

	return { root, input: root.querySelector('input')! };
}

test('renders a native switch that is off and medium, without data-state', async () => {
	const { root, input } = await renderSwitch();
	const label = root.querySelector('[data-ui-switch-label]')!;

	expect(input.getAttribute('type')).toBe('checkbox');
	expect(input.getAttribute('role')).toBe('switch');
	expect(input.hasAttribute('data-ui-switch-control')).toBe(true);
	expect(input.hasAttribute('checked')).toBe(false);
	expect(label.getAttribute('for')).toBe(input.id);
	expect(texts([label])).toEqual(['Notify me']);
	expect(root.getAttribute('data-size')).toBe('medium');
	expect(root.hasAttribute('data-state')).toBe(false);
	expectContract(root, 'switch');
});

test('renders its initial state, size, description and disabled state', async () => {
	const { root, input } = await renderSwitch({
		checked: true,
		size: 'large',
		disabled: true,
		description: 'By email.'
	});
	const description = root.querySelector('[data-ui-switch-description]')!;

	expect(input.hasAttribute('checked')).toBe(true);
	expect(input.hasAttribute('disabled')).toBe(true);
	expect(input.getAttribute('aria-describedby')).toBe(description.id);
	expect(root.getAttribute('data-size')).toBe('large');
	expect(root.getAttribute('data-disabled')).toBe('');
	expectContract(root, 'switch');
});

test.each([
	[0, '0'],
	['', ''],
	[undefined, null]
])('writes the value %o as %o', async (value, expected) => {
	const { input } = await renderSwitch({ value });

	expect(input.getAttribute('value')).toBe(expected);
});

test('sends class to the root and every other attribute to the input', async () => {
	const { root, input } = await renderSwitch({ class: 'custom', name: 'notify', slot: 'aside' });

	expect(root.className).toBe('custom');
	expect(input.getAttribute('name')).toBe('notify');
	expect(root.querySelector('[slot]')).toBeNull();
});

test('takes its label from the slot', async () => {
	const { root } = await renderSwitch({ label: undefined }, { label: '<em>Notify</em>' });

	expect(root.querySelector('label > em')?.textContent).toBe('Notify');
});

test('throws without a label and for content between its tags', async () => {
	await expect(renderSwitch({ label: undefined })).rejects.toThrow('Switch: "label" is required.');
	await expect(renderSwitch({}, { default: 'Notify' })).rejects.toThrow(
		'Switch: pass the label as the "label" prop or slot, not between its tags.'
	);
});
