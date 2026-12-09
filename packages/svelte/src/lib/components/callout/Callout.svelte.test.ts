import { expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { expectContract } from '../../test/contract.js';
import CalloutTestHost from './CalloutTestHost.svelte';
import type { CalloutAnnouncement, CalloutVariant } from './types.js';

const ignore = ['data-attached'];
const variants: CalloutVariant[] = ['neutral', 'info', 'success', 'warning', 'danger'];
const announcements: Record<
	CalloutAnnouncement,
	{ role?: string; live?: string; atomic?: string }
> = {
	none: {},
	polite: { role: 'status', live: 'polite', atomic: 'true' },
	assertive: { role: 'alert', live: 'assertive', atomic: 'true' }
};

const callout = (screen: { container: Element }) =>
	screen.container.querySelector<HTMLElement>('[data-ui-callout]')!;

test('renders a passive neutral message by default with no live-region attributes', async () => {
	const screen = await render(CalloutTestHost);
	const element = callout(screen);

	expect(element).toHaveAttribute('data-variant', 'neutral');
	expect(element).toHaveAttribute('data-announcement', 'none');
	expect(element).not.toHaveAttribute('role');
	expect(element).not.toHaveAttribute('aria-live');
	expect(element).not.toHaveAttribute('aria-atomic');
	expect(element.querySelector('[data-ui-callout-icon]')).toBeNull();
	expect(element.querySelector('[data-ui-callout-content]')).toHaveTextContent(
		'Opening balance updated.'
	);
	expectContract(element, 'callout', { ignore });
});

test('adds exactly the role and live-region attributes the announcement asks for', async () => {
	for (const [announcement, expected] of Object.entries(announcements) as [
		CalloutAnnouncement,
		(typeof announcements)[CalloutAnnouncement]
	][]) {
		const screen = await render(CalloutTestHost, { announcement });
		const element = callout(screen);

		expect(element.getAttribute('role') ?? undefined).toBe(expected.role);
		expect(element.getAttribute('aria-live') ?? undefined).toBe(expected.live);
		expect(element.getAttribute('aria-atomic') ?? undefined).toBe(expected.atomic);
		expectContract(element, 'callout', { ignore });
		screen.unmount();
	}
});

test('exposes every variant independently of the announcement', async () => {
	for (const variant of variants) {
		const screen = await render(CalloutTestHost, { variant, announcement: 'polite' });
		const element = callout(screen);

		expect(element).toHaveAttribute('data-variant', variant);
		expect(element).toHaveAttribute('role', 'status');
		screen.unmount();
	}
});

test('exposes the live region before its content changes and keeps the same element', async () => {
	const screen = await render(CalloutTestHost, { announcement: 'assertive', message: '' });
	const element = callout(screen);

	expect(screen.getByRole('alert').element()).toBe(element);
	expect(element).toHaveTextContent('');

	await screen.rerender({ announcement: 'assertive', message: 'Import failed.' });

	expect(callout(screen)).toBe(element);
	expect(screen.getByRole('alert')).toHaveTextContent('Import failed.');
});

test('follows a parent changing announcement, variant and icon after mount', async () => {
	const screen = await render(CalloutTestHost, { variant: 'info', announcement: 'none' });
	const element = callout(screen);

	await screen.rerender({
		variant: 'danger',
		announcement: 'polite',
		withIcon: true,
		message: 'Opening balance updated.'
	});

	expect(callout(screen)).toBe(element);
	expect(element).toHaveAttribute('data-variant', 'danger');
	expect(element).toHaveAttribute('data-announcement', 'polite');
	expect(element).toHaveAttribute('role', 'status');
	expect(element.querySelector('[data-ui-callout-icon] svg')).toHaveAttribute(
		'aria-hidden',
		'true'
	);
	expectContract(element, 'callout', { ignore });

	await screen.rerender({ announcement: 'none', withIcon: false });

	expect(element).not.toHaveAttribute('role');
	expect(element).not.toHaveAttribute('aria-live');
	expect(element.querySelector('[data-ui-callout-icon]')).toBeNull();
});

test('forwards class, attributes, the accessible name and attachments to the root', async () => {
	const onattach = vi.fn();
	const screen = await render(CalloutTestHost, { announcement: 'polite', onattach });
	const element = screen.getByRole('status', { name: 'Balance update' }).element();

	expect(element).toBe(callout(screen));
	expect(element).toHaveAttribute('id', 'balance-message');
	expect(element).toHaveAttribute('data-attached', '');
	expect(element).toHaveClass('consumer-callout', { exact: true });
	expect(onattach).toHaveBeenCalledWith(element);
});
