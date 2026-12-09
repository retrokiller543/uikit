import { expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-svelte';
import { expectContract } from '../../test/contract.js';
import OptionCardTestHost from './OptionCardTestHost.svelte';

const rootOf = (control: { element(): Element }) =>
	control.element().closest('[data-ui-option-card]')!;

// The stretched label covers the input in surface mode, so a pointer reaches the card through it.
const toggle = (control: { element(): Element }) =>
	userEvent.click(rootOf(control).querySelector('[data-ui-option-card-label]')!);

test('renders a checkbox card in surface mode and keeps to its contract', async () => {
	const onchange = vi.fn((event: Event) => (event.currentTarget as HTMLInputElement).checked);
	const screen = await render(OptionCardTestHost, { onchange });
	const control = screen.getByRole('checkbox', { name: 'Annual plan' });
	const root = rootOf(control);

	await expect.element(control).toHaveAttribute('name', 'plan');
	await expect.element(control).toHaveAttribute('value', 'annual');
	await expect.element(control).toHaveAttribute('form', 'card-form');
	expect(root).toHaveClass('custom-card');
	expect(control.element()).not.toHaveClass('custom-card');
	expect(root).toHaveAttribute('data-type', 'checkbox');
	expect(root).toHaveAttribute('data-selection-target', 'surface');
	expect(root.querySelector('[data-ui-card]')).toHaveAttribute('data-variant', 'outlined');
	expect(control.element()).not.toHaveAttribute('aria-checked');
	expectContract(root, 'option-card');

	// The stretched label covers the card, so a pointer over the body lands on it and toggles.
	const body = root.querySelector('[data-ui-card-body]')!.getBoundingClientRect();
	const label = root.querySelector('[data-ui-option-card-label]');
	expect(document.elementFromPoint(body.x + body.width / 2, body.y + body.height / 2)).toBe(label);
	expect(control.element().getBoundingClientRect().width).toBeGreaterThan(0);
	expect(getComputedStyle(control.element()).opacity).toBe('1');
	await toggle(control);
	await expect.element(control).toBeChecked();
	expect(root).toHaveAttribute('data-selected');
	expect(onchange).toHaveReturnedWith(true);
	await expect.element(screen.getByTestId('state')).toHaveTextContent('selected');
	expectContract(root, 'option-card');
});

test('with a control target the input is a visible control that alone toggles', async () => {
	const screen = await render(OptionCardTestHost, { selectionTarget: 'control' });
	const control = screen.getByRole('checkbox', { name: 'Annual plan' });
	const root = rootOf(control);
	const box = control.element().getBoundingClientRect();

	expect(root).toHaveAttribute('data-selection-target', 'control');
	expect(box.width).toBeGreaterThan(0);
	expect(getComputedStyle(control.element()).opacity).toBe('1');
	expect(getComputedStyle(control.element()).position).toBe('static');
	expect(getComputedStyle(rootOf(control).querySelector('label')!).position).not.toBe('absolute');

	await control.click();
	await expect.element(control).toBeChecked();
	expectContract(root, 'option-card');
});

test('actions stay clickable above a surface input and do not toggle it', async () => {
	const onaction = vi.fn();
	const screen = await render(OptionCardTestHost, { onaction });
	const control = screen.getByRole('checkbox', { name: 'Annual plan' });

	await screen.getByRole('button', { name: 'Compare' }).click();

	expect(onaction).toHaveBeenCalledOnce();
	await expect.element(control).not.toBeChecked();
	expect(
		rootOf(control).querySelector('[data-ui-option-card-actions]')?.contains(control.element())
	).toBe(false);
});

test('radio cards sharing a name select exclusively and keep arrow keys', async () => {
	const screen = await render(OptionCardTestHost, { type: 'radio', set: true });
	const monthly = screen.getByRole('radio', { name: 'Monthly plan' });
	const annual = screen.getByRole('radio', { name: 'Annual plan' });

	await expect.element(screen.getByRole('group', { name: 'Plan' })).toBeVisible();
	await toggle(monthly);
	await expect.element(monthly).toBeChecked();
	expect(rootOf(monthly)).toHaveAttribute('data-selected');

	await userEvent.keyboard('{ArrowDown}');
	await expect.element(annual).toBeChecked();
	await expect.element(annual).toHaveFocus();
	await expect.element(monthly).not.toBeChecked();
	expect(rootOf(monthly)).not.toHaveAttribute('data-selected');
	expect(rootOf(annual)).toHaveAttribute('data-selected');
});

test('a radio card reflects being unchecked by a sibling after a bound start', async () => {
	const screen = await render(OptionCardTestHost, {
		type: 'radio',
		set: true,
		defaultSelected: true
	});
	const monthly = screen.getByRole('radio', { name: 'Monthly plan' });

	await expect.element(screen.getByRole('radio', { name: 'Annual plan' })).toBeChecked();
	await toggle(monthly);

	expect(rootOf(screen.getByRole('radio', { name: 'Annual plan' }))).not.toHaveAttribute(
		'data-selected'
	);
});

test('a radio card set from code unchecks its sibling and both report it', async () => {
	const screen = await render(OptionCardTestHost, { pair: true });
	const first = screen.getByRole('radio', { name: 'First plan' });

	await expect.element(first).toBeChecked();
	await screen.getByRole('button', { name: 'Select second' }).click();

	await expect.element(screen.getByRole('radio', { name: 'Second plan' })).toBeChecked();
	await expect.element(first).not.toBeChecked();
	await expect.element(screen.getByTestId('pair')).toHaveTextContent('false/true');
	expect(rootOf(first)).not.toHaveAttribute('data-selected');
});

test('references a visible disabled reason and blocks activation', async () => {
	const screen = await render(OptionCardTestHost, { disabled: true, withReason: true });
	const control = screen.getByRole('checkbox', { name: 'Annual plan' });
	const reason = screen.getByText('Contact sales');
	const ids = control.element().getAttribute('aria-describedby')!.split(' ');

	await expect.element(control).toBeDisabled();
	await expect.element(reason).toBeVisible();
	expect(ids).toContain('extra');
	expect(ids).toContain(reason.element().id);
	await control.click({ force: true });
	await expect.element(control).not.toBeChecked();
	expect(rootOf(control)).toHaveAttribute('data-disabled');
	expectContract(rootOf(control), 'option-card');
});

test.each(['checkbox', 'radio'] as const)('a %s card is restored by form reset', async (type) => {
	const screen = await render(OptionCardTestHost, { type, defaultSelected: true, bound: true });
	const control = screen.getByRole(type, { name: 'Annual plan' });

	await expect.element(control).toBeChecked();
	if (type === 'checkbox') {
		await toggle(control);
		await expect.element(control).not.toBeChecked();
	} else {
		await screen.getByRole('button', { name: 'Toggle externally' }).click();
	}
	await screen.getByRole('button', { name: 'Reset' }).click();

	await expect.element(control).toBeChecked();
	await expect.element(screen.getByTestId('state')).toHaveTextContent('selected');
	expect(rootOf(control)).toHaveAttribute('data-selected');
});

test('a default-selected card without a binding restores on reset', async () => {
	const screen = await render(OptionCardTestHost, { bound: false, defaultSelected: true });
	const control = screen.getByRole('checkbox', { name: 'Annual plan' });

	await toggle(control);
	await expect.element(control).not.toBeChecked();
	await screen.getByRole('button', { name: 'Reset' }).click();

	await expect.element(control).toBeChecked();
});

test('an unbound radio card restores on reset', async () => {
	const screen = await render(OptionCardTestHost, {
		type: 'radio',
		bound: false,
		defaultSelected: true
	});
	const control = screen.getByRole('radio', { name: 'Annual plan' });

	(control.element() as HTMLInputElement).checked = false;
	await screen.getByRole('button', { name: 'Reset' }).click();

	await expect.element(control).toBeChecked();
	expect(rootOf(control)).toHaveAttribute('data-selected');
});

test('follows props that change after mount', async () => {
	const screen = await render(OptionCardTestHost);
	const control = screen.getByRole('checkbox', { name: 'Annual plan' });

	await screen.getByRole('button', { name: 'Toggle externally' }).click();
	await expect.element(control).toBeChecked();
	expect(rootOf(control)).toHaveAttribute('data-selected');

	await screen.getByRole('button', { name: 'Toggle disabled' }).click();
	await expect.element(control).toBeDisabled();
	expect(rootOf(control)).toHaveAttribute('data-disabled');

	await screen.getByRole('button', { name: 'Rename' }).click();
	await expect.element(control).toHaveAttribute('name', 'tier');
});
