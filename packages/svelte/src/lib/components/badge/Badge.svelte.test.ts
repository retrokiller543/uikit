import { expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { expectContract } from '../../test/contract.js';
import BadgeTestHost from './BadgeTestHost.svelte';
import type { BadgeVariant } from './types.js';

const ignore = ['data-test-attached'];
const variants: BadgeVariant[] = ['neutral', 'accent', 'info', 'success', 'warning', 'danger'];

test('renders passive content with the neutral default and no role', async () => {
	const screen = await render(BadgeTestHost);
	const badge = screen.getByText('Reconciled').element().closest('span')!;

	expect(badge).toHaveAttribute('data-ui-badge');
	expect(badge).toHaveAttribute('data-variant', 'neutral');
	expect(badge).not.toHaveAttribute('role');
	expect(badge).not.toHaveAttribute('aria-live');
	expect(badge).not.toHaveAttribute('tabindex');
	expectContract(badge, 'badge', { ignore });
});

test('exposes every variant as data-variant', async () => {
	for (const variant of variants) {
		const screen = await render(BadgeTestHost, { variant });
		const badge = screen.getByText('Reconciled').element().closest('span')!;

		expect(badge).toHaveAttribute('data-variant', variant);
		expectContract(badge, 'badge', { ignore });
		screen.unmount();
	}
});

test('forwards class, attributes, handlers and attachments to the span', async () => {
	const onclick = vi.fn();
	const screen = await render(BadgeTestHost, { variant: 'accent', onclick });
	const badge = screen.getByText('Reconciled').element().closest('span')!;

	expect(badge).toHaveAttribute('id', 'account-status');
	expect(badge).toHaveAttribute('title', 'Current account status');
	expect(badge).toHaveAttribute('data-test-attached', 'true');
	expect(badge).toHaveClass('custom-badge', { exact: true });

	badge.click();
	expect(onclick).toHaveBeenCalledOnce();
});
