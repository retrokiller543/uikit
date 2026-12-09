import { expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { expectContract } from '../../test/contract.js';
import ButtonTestHost from './ButtonTestHost.svelte';

test('renders a native button with defaults that keeps to its contract', async () => {
	const onclick = vi.fn();
	const screen = await render(ButtonTestHost, { label: 'Save changes', onclick });
	const button = screen.getByRole('button', { name: 'Save changes' });

	expect(button.element().tagName).toBe('BUTTON');
	await expect.element(button).toHaveAttribute('type', 'button');
	await expect.element(button).toHaveAttribute('data-variant', 'primary');
	await expect.element(button).toHaveAttribute('data-size', 'medium');
	await expect.element(button).toHaveAttribute('data-shape', 'default');
	await expect.element(button).toHaveAttribute('name', 'intent');
	await expect.element(button).toHaveClass('custom-button', { exact: true });
	await expect.element(button).not.toHaveAttribute('aria-busy');
	expectContract(button.element(), 'button');

	await button.click();
	expect(onclick).toHaveBeenCalledOnce();
});

test('exposes variant, size, shape and full width as state', async () => {
	const screen = await render(ButtonTestHost, {
		label: 'Delete',
		variant: 'danger',
		size: 'large',
		shape: 'square',
		fullWidth: true
	});
	const button = screen.getByRole('button', { name: 'Delete' });

	await expect.element(button).toHaveAttribute('data-variant', 'danger');
	await expect.element(button).toHaveAttribute('data-size', 'large');
	await expect.element(button).toHaveAttribute('data-shape', 'square');
	await expect.element(button).toHaveAttribute('data-full-width', 'true');
	expectContract(button.element(), 'button');
});

test('renders an anchor with href that keeps to its contract', async () => {
	const onclick = vi.fn((event: MouseEvent) => event.preventDefault());
	const screen = await render(ButtonTestHost, { label: 'View', href: '/transactions', onclick });
	const link = screen.getByRole('link', { name: 'View' });

	expect(link.element().tagName).toBe('A');
	await expect.element(link).toHaveAttribute('href', '/transactions');
	await expect.element(link).not.toHaveAttribute('type');
	await expect.element(link).not.toHaveAttribute('disabled');
	expectContract(link.element(), 'button');

	await link.click();
	expect(onclick).toHaveBeenCalledOnce();
});

test('puts the icon on the chosen side, hidden from assistive technology', async () => {
	const screen = await render(ButtonTestHost, {
		label: 'Continue',
		icon: true,
		iconPlacement: 'end'
	});
	const button = screen.getByRole('button', { name: 'Continue' }).element();
	const label = button.querySelector('[data-ui-button-label]');

	expect(label?.nextElementSibling?.getAttribute('data-ui-button-icon')).not.toBeNull();
	expect(label?.nextElementSibling?.getAttribute('aria-hidden')).toBe('true');
	expectContract(button, 'button', { ignore: ['data-testid'] });
});

test('is icon-only without a label', async () => {
	const screen = await render(ButtonTestHost, { icon: true, 'aria-label': 'Add', shape: 'circle' });
	const button = screen.getByRole('button', { name: 'Add' });

	await expect.element(button).toHaveAttribute('data-icon-only', 'true');
	expect(button.element().querySelector('[data-ui-button-label]')).toBeNull();
	expectContract(button.element(), 'button', { ignore: ['data-testid'] });
});

test('loading sets aria-busy, shows the spinner and blocks activation', async () => {
	const onclick = vi.fn();
	const screen = await render(ButtonTestHost, {
		label: 'Saving',
		icon: true,
		loading: true,
		onclick
	});
	const button = screen.getByRole('button', { name: 'Saving' });
	const element = button.element();

	expect((element as HTMLButtonElement).disabled).toBe(false);
	await expect.element(button).toHaveAttribute('aria-disabled', 'true');
	await expect.element(button).toHaveAttribute('aria-busy', 'true');
	await expect.element(button).toHaveAttribute('data-loading', 'true');
	expect(element.querySelector('[data-ui-button-spinner]')?.getAttribute('aria-hidden')).toBe(
		'true'
	);
	expect(element.querySelector('[data-ui-button-icon]')).toBeNull();
	expectContract(element, 'button');

	await button.click({ force: true });
	expect(onclick).not.toHaveBeenCalled();
});

test('loading does not submit a form', async () => {
	const onsubmit = vi.fn((event: Event) => event.preventDefault());
	const screen = await render(ButtonTestHost, { label: 'Send', type: 'submit', loading: true });
	const form = screen.baseElement.querySelector('form')!;
	form.addEventListener('submit', onsubmit);

	await screen.getByRole('button', { name: 'Send' }).click({ force: true });
	expect(onsubmit).not.toHaveBeenCalled();
});

test('loading keeps focus and the tab order, and toggling it off restores activation', async () => {
	const onclick = vi.fn();
	const screen = await render(ButtonTestHost, { label: 'Save', onclick });
	const button = screen.getByRole('button', { name: 'Save' });
	const element = button.element() as HTMLButtonElement;

	element.focus();
	await screen.rerender({ label: 'Save', onclick, loading: true });
	expect(document.activeElement).toBe(element);
	expect(element.tabIndex).toBe(0);
	await button.click({ force: true });
	expect(onclick).not.toHaveBeenCalled();

	await screen.rerender({ label: 'Save', onclick, loading: false });
	await expect.element(button).not.toHaveAttribute('aria-disabled');
	await expect.element(button).not.toHaveAttribute('aria-busy');
	await button.click();
	expect(onclick).toHaveBeenCalledOnce();
});

test('gaining and losing href swaps the element without stale attributes', async () => {
	const screen = await render(ButtonTestHost, { label: 'Go', loading: true });
	await expect.element(screen.getByRole('button', { name: 'Go' })).toHaveAttribute('aria-busy');

	await screen.rerender({ label: 'Go', loading: true, href: '/next' });
	const link = screen.getByRole('link', { name: 'Go' });
	expect(link.element().tagName).toBe('A');
	await expect.element(link).toHaveAttribute('href', '/next');
	for (const name of ['type', 'name', 'value', 'disabled', 'aria-busy', 'aria-disabled']) {
		expect(link.element().hasAttribute(name)).toBe(false);
	}
	expect(screen.getByRole('button').elements()).toHaveLength(0);

	await screen.rerender({ label: 'Go', href: undefined });
	const button = screen.getByRole('button', { name: 'Go' });
	expect(button.element().tagName).toBe('BUTTON');
	expect(button.element().hasAttribute('href')).toBe(false);
	await expect.element(button).toHaveAttribute('type', 'button');
});

test('puts the spinner after the label when the icon placement is end', async () => {
	const screen = await render(ButtonTestHost, {
		label: 'Saving',
		icon: true,
		iconPlacement: 'end',
		loading: true
	});
	const button = screen.getByRole('button', { name: 'Saving' }).element();
	const label = button.querySelector('[data-ui-button-label]');

	expect(label?.nextElementSibling).toBe(button.querySelector('[data-ui-button-spinner]'));
});

test('disabled uses native disabled semantics', async () => {
	const onclick = vi.fn();
	const screen = await render(ButtonTestHost, { label: 'Off', disabled: true, onclick });
	const button = screen.getByRole('button', { name: 'Off' });

	await expect.element(button).toBeDisabled();
	await expect.element(button).not.toHaveAttribute('aria-busy');
	await button.click({ force: true });
	expect(onclick).not.toHaveBeenCalled();
});
