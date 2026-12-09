import { expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { expectContract } from '../../test/contract.js';
import SeparatorTestHost from './SeparatorTestHost.svelte';

test('renders a native horizontal rule that keeps to its contract', async () => {
	const screen = await render(SeparatorTestHost);
	const separator = screen.getByRole('separator', { name: 'Section boundary' });

	expect(separator.element().tagName).toBe('HR');
	await expect.element(separator).toHaveAttribute('data-ui-separator');
	await expect.element(separator).toHaveAttribute('data-orientation', 'horizontal');
	await expect.element(separator).not.toHaveAttribute('aria-orientation');
	expectContract(separator.element(), 'separator', { ignore: ['data-test-attached'] });
});

test('sets aria-orientation when vertical', async () => {
	const screen = await render(SeparatorTestHost, { orientation: 'vertical' });
	const separator = screen.getByRole('separator', { name: 'Section boundary' });

	await expect.element(separator).toHaveAttribute('aria-orientation', 'vertical');
	await expect.element(separator).toHaveAttribute('data-orientation', 'vertical');
	expectContract(separator.element(), 'separator', { ignore: ['data-test-attached'] });
});

test('forwards class, attributes, handlers and attachments to the rule', async () => {
	const onclick = vi.fn();
	const screen = await render(SeparatorTestHost, { onclick });
	const separator = screen.getByRole('separator', { name: 'Section boundary' });

	await expect.element(separator).toHaveClass('custom-separator', { exact: true });
	await expect.element(separator).toHaveAttribute('data-test-attached', 'true');

	await separator.click();
	expect(onclick).toHaveBeenCalledOnce();
});
