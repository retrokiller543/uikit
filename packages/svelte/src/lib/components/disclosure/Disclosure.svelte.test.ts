import { expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { expectContract } from '../../test/contract.js';
import DisclosureTestHost from './DisclosureTestHost.svelte';

const ignore = ['data-testid'];

test('links the native trigger to its content and keeps to the contract', async () => {
	const onopenchange = vi.fn();
	const screen = await render(DisclosureTestHost, { onopenchange });
	const trigger = screen.getByRole('button', { name: 'Account details' });
	const content = screen.getByLabelText('Account details');
	const root = screen.getByTestId('root');

	await expect.element(root).toHaveAttribute('id', 'root');
	await expect.element(root).toHaveClass('custom', { exact: true });
	await expect.element(trigger).toHaveAttribute('aria-expanded', 'false');
	await expect.element(trigger).toHaveAttribute('type', 'button');
	await expect.element(content).not.toBeVisible();
	await expect.element(trigger).toHaveAttribute('data-ui-disclosure-trigger', '');
	await expect.element(trigger).toHaveAttribute('data-state', 'closed');
	expectContract(root.element(), 'disclosure', { ignore });

	await trigger.click();

	await expect.element(trigger).toHaveAttribute('aria-expanded', 'true');
	await expect.element(content).toBeVisible();
	await expect.element(screen.getByTestId('disclosure-state')).toHaveTextContent('open');
	expect(trigger.element().getAttribute('aria-controls')).toBe(content.element().id);
	expect(trigger.element().id).toBe(content.element().getAttribute('aria-labelledby'));
	expect(onopenchange).toHaveBeenCalledWith({
		open: true,
		source: 'trigger',
		trigger: trigger.element()
	});
	expectContract(root.element(), 'disclosure', { ignore });
});

test('retains DOM state by default and loses it in lazy mode', async () => {
	const retained = await render(DisclosureTestHost, { defaultOpen: true });
	const retainedTrigger = retained.getByRole('button', { name: 'Account details' });

	await retained.getByLabelText('Nickname').fill('Changed');
	await retainedTrigger.click();
	await expect.element(retained.getByLabelText('Nickname')).not.toBeVisible();
	await retainedTrigger.click();
	await expect.element(retained.getByLabelText('Nickname')).toHaveValue('Changed');

	retained.unmount();
	const lazy = await render(DisclosureTestHost, { defaultOpen: true, mount: 'open' });
	const lazyTrigger = lazy.getByRole('button', { name: 'Account details' });

	await lazy.getByLabelText('Nickname').fill('Changed');
	await lazyTrigger.click();
	expect(lazy.getByLabelText('Nickname').elements()).toHaveLength(0);
	await lazyTrigger.click();
	await expect.element(lazy.getByLabelText('Nickname')).toHaveValue('Everyday');
});

test('a disabled disclosure does not toggle', async () => {
	const screen = await render(DisclosureTestHost, { disabled: true });
	const trigger = screen.getByRole('button', { name: 'Account details' });

	await expect.element(trigger).toBeDisabled();
	await trigger.click({ force: true });
	await expect.element(screen.getByTestId('disclosure-state')).toHaveTextContent('closed');
	expectContract(screen.getByTestId('root').element(), 'disclosure', { ignore });
});

test('a handler that prevents the click cancels the toggle', async () => {
	const onclick = vi.fn((event: MouseEvent) => event.preventDefault());
	const onopenchange = vi.fn();
	const screen = await render(DisclosureTestHost, { onclick, onopenchange });
	const trigger = screen.getByRole('button', { name: 'Account details' });

	await trigger.click();

	expect(onclick).toHaveBeenCalledOnce();
	expect(onopenchange).not.toHaveBeenCalled();
	await expect.element(trigger).toHaveAttribute('aria-expanded', 'false');
	await expect.element(screen.getByTestId('disclosure-state')).toHaveTextContent('closed');
});

test('lazy content leaves aria-controls off while it is not rendered', async () => {
	const screen = await render(DisclosureTestHost, { mount: 'open' });
	const trigger = screen.getByRole('button', { name: 'Account details' });

	await expect.element(trigger).not.toHaveAttribute('aria-controls');
	await trigger.click();
	const content = screen.getByLabelText('Account details');
	expect(trigger.element().getAttribute('aria-controls')).toBe(content.element().id);
	expectContract(screen.getByTestId('root').element(), 'disclosure', { ignore });
	await trigger.click();
	await expect.element(trigger).not.toHaveAttribute('aria-controls');
});

test('reports the trigger from an async click handler', async () => {
	const onopenchange = vi.fn();
	const screen = await render(DisclosureTestHost, { onopenchange, deferToggle: true });
	const trigger = screen.getByRole('button', { name: 'Account details' });

	await trigger.click();

	await vi.waitFor(() => expect(onopenchange).toHaveBeenCalledOnce());
	expect(onopenchange.mock.calls[0]?.[0].trigger).toBe(trigger.element());
});

test('closed content stays hidden under a theme layer that sets display', async () => {
	const style = document.createElement('style');

	style.textContent =
		'@layer uikit-structure, theme; @layer theme { [data-ui-disclosure-content] { display: grid; } }';
	document.head.append(style);

	try {
		const screen = await render(DisclosureTestHost);

		await expect.element(screen.getByLabelText('Account details')).not.toBeVisible();
	} finally {
		style.remove();
	}
});
