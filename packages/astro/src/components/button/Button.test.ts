import { expectContract } from '@tosic/uikit-contract/testing';
import { expect, test } from 'vitest';
import { expectForwarded } from '../../test/expect.js';
import { render, renderRoot } from '../../test/render.js';
import { Button, type ButtonProps } from './index.js';

const icon = '<svg viewBox="0 0 1 1"></svg>';

/** The button rendered with `props` and an icon, checked against its contract. */
async function renderWithIcon(props: Record<string, unknown>) {
	const button = await renderRoot(Button, { props, slots: { icon } });

	expectContract(button, 'button');

	return button;
}

/** The parts of `button`, in order, such as `['icon', 'label']`. */
function parts(button: Element) {
	return [...button.children].map((child) =>
		child
			.getAttributeNames()
			.join()
			.replace(/.*data-ui-button-(\w+).*/, '$1')
	);
}

test('renders a native button with defaults', async () => {
	const button = await renderRoot(Button, { props: { label: 'Save changes' } });

	expect(button.localName).toBe('button');
	expect(button.textContent?.trim()).toBe('Save changes');
	expect(button.getAttribute('type')).toBe('button');
	expect(button.getAttribute('data-variant')).toBe('primary');
	expect(button.getAttribute('data-size')).toBe('medium');
	expect(button.getAttribute('data-shape')).toBe('default');
	expect(
		['disabled', 'aria-busy', 'aria-disabled', 'data-loading', 'data-icon-only'].filter((name) =>
			button.hasAttribute(name)
		)
	).toEqual([]);
	expectContract(button, 'button');
});

test('exposes variant, size, shape, full width, type and disabled', async () => {
	const props = {
		label: 'Delete',
		variant: 'danger',
		size: 'large',
		shape: 'square',
		fullWidth: true,
		type: 'submit',
		disabled: true
	} satisfies ButtonProps;
	const button = await renderRoot(Button, { props });

	expect(button.getAttribute('data-variant')).toBe('danger');
	expect(button.getAttribute('data-size')).toBe('large');
	expect(button.getAttribute('data-shape')).toBe('square');
	expect(button.hasAttribute('data-full-width')).toBe(true);
	expect(button.getAttribute('type')).toBe('submit');
	expect(button.hasAttribute('disabled')).toBe(true);
	expectContract(button, 'button');
});

test('renders an anchor with href, without button attributes', async () => {
	const link = await renderRoot(Button, { props: { label: 'View', href: '/transactions' } });

	expect(link.localName).toBe('a');
	expect(link.getAttribute('href')).toBe('/transactions');
	expect(
		['type', 'disabled', 'aria-busy', 'data-loading'].filter((name) => link.hasAttribute(name))
	).toEqual([]);
	expectContract(link, 'button');
});

test('takes the label from a slot', async () => {
	const button = await renderRoot(Button, { slots: { label: 'Save <em>now</em>' } });

	expect(button.querySelector('[data-ui-button-label]')?.innerHTML).toBe('Save <em>now</em>');
});

test.each(['start', 'end'])('puts the icon at the %s, hidden', async (iconPlacement) => {
	const button = await renderWithIcon({ label: 'Continue', iconPlacement });
	const expected = iconPlacement === 'start' ? ['icon', 'label'] : ['label', 'icon'];

	expect(parts(button)).toEqual(expected);
	expect(button.querySelector('[data-ui-button-icon]')?.getAttribute('aria-hidden')).toBe('true');
});

test.each([{ 'aria-label': 'Add' }, { 'aria-labelledby': 'heading' }])(
	'is icon-only without a label, named by %o',
	async (name) => {
		const button = await renderWithIcon(name);

		expect(parts(button)).toEqual(['icon']);
		expect(button.hasAttribute('data-icon-only')).toBe(true);
		expect(Object.entries(name).every(([key, value]) => button.getAttribute(key) === value)).toBe(
			true
		);
	}
);

test.each([
	{ label: 'Saving', expected: ['spinner', 'label'] },
	{ label: 'Saving', iconPlacement: 'end', expected: ['label', 'spinner'] },
	{ 'aria-label': 'Saving', iconPlacement: 'end', expected: ['spinner'] }
])('loading replaces the icon by the spinner: %o', async ({ expected, ...props }) => {
	const button = await renderWithIcon({ ...props, loading: true });

	expect(parts(button)).toEqual(expected);
	expect(button.querySelector('[data-ui-button-spinner]')?.getAttribute('aria-hidden')).toBe(
		'true'
	);
	expect(button.getAttribute('aria-busy')).toBe('true');
	expect(button.getAttribute('aria-disabled')).toBe('true');
	expect(button.hasAttribute('data-loading')).toBe(true);
	expect(button.hasAttribute('disabled')).toBe(false);
});

test('forwards class and attributes to the root and leaves slot out', async () => {
	const button = await expectForwarded(Button, { props: { label: 'Save', name: 'intent' } });

	expect(button.getAttribute('name')).toBe('intent');
});

test.each([{}, { label: ' ' }, { 'aria-label': '  ' }, { href: '/x' }])(
	'throws without a name: %o',
	async (props) => {
		await expect(render(Button, { props })).rejects.toThrow('Button: "label" is required, or');
	}
);

test('throws for content between the tags', async () => {
	await expect(
		render(Button, { props: { label: 'Save' }, slots: { default: 'Save' } })
	).rejects.toThrow('Button: pass the label as the "label" prop or slot, not between its tags.');
});

test('throws for a label given twice', async () => {
	await expect(
		render(Button, { props: { label: 'Save' }, slots: { label: 'Save' } })
	).rejects.toThrow('Button: pass "label" as a prop or as a slot, not both.');
});
