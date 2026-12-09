import { expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { expectContract } from '../../test/contract.js';
import BannerTestHost from './BannerTestHost.svelte';
import type { BannerAnnouncement, BannerVariant } from './types.js';

const ignore = ['data-attached'];
const variants: BannerVariant[] = ['neutral', 'info', 'success', 'warning', 'danger'];
const announcements: Record<BannerAnnouncement, { role?: string; live?: string }> = {
	none: {},
	polite: { role: 'status', live: 'polite' },
	assertive: { role: 'alert', live: 'assertive' }
};

const banner = (screen: { container: Element }) =>
	screen.container.querySelector<HTMLElement>('[data-ui-banner]')!;

test('renders the title, body, icon and actions in their parts', async () => {
	const screen = await render(BannerTestHost);
	const element = banner(screen);

	expect(element).toHaveAttribute('data-variant', 'neutral');
	expect(element).toHaveAttribute('data-announcement', 'none');
	expect(element).toHaveAttribute('data-has-icon', '');
	expect(element.querySelector('h2[data-ui-banner-title]')).toHaveTextContent(
		'Bank connection needs attention'
	);
	expect(element.querySelector('[data-ui-banner-body]')).toHaveTextContent(
		'Reconnect the account to continue importing transactions.'
	);
	expect(element.querySelector('[data-ui-banner-icon] svg')).toHaveAttribute('aria-hidden', 'true');
	const actions = element.querySelector('[data-ui-banner-actions]');

	expect(actions).toContainElement(screen.getByRole('button', { name: 'Reconnect' }).element());
	expect(actions).toContainElement(screen.getByRole('link', { name: 'Learn more' }).element());
	expectContract(element, 'banner', { ignore });
});

test('omits the icon and actions parts and data-has-icon when not given', async () => {
	const screen = await render(BannerTestHost, { withIcon: false, withActions: false });
	const element = banner(screen);

	expect(element).not.toHaveAttribute('data-has-icon');
	expect(element.querySelector('[data-ui-banner-icon]')).toBeNull();
	expect(element.querySelector('[data-ui-banner-actions]')).toBeNull();
	expectContract(element, 'banner', { ignore });
});

test('adds only the requested announcement and names an announced banner by its title', async () => {
	for (const [announcement, expected] of Object.entries(announcements) as [
		BannerAnnouncement,
		(typeof announcements)[BannerAnnouncement]
	][]) {
		const screen = await render(BannerTestHost, { announcement });
		const element = banner(screen);

		expect(element.getAttribute('role') ?? undefined).toBe(expected.role);
		expect(element.getAttribute('aria-live') ?? undefined).toBe(expected.live);

		if (expected.role) {
			expect(element).toHaveAttribute('aria-atomic', 'true');
			expect(element).toHaveAttribute('aria-labelledby');
			expect(
				screen.getByRole(expected.role, { name: 'Bank connection needs attention' }).element()
			).toBe(element);
		} else {
			expect(element).not.toHaveAttribute('aria-atomic');
			expect(element).not.toHaveAttribute('aria-labelledby');
		}

		expectContract(element, 'banner', { ignore });
		screen.unmount();
	}
});

test('renders the heading at the requested level and it names the region', async () => {
	const screen = await render(BannerTestHost, { announcement: 'polite', headingLevel: 4 });
	const element = banner(screen);
	const heading = element.querySelector<HTMLElement>('[data-ui-banner-title]')!;

	expect(heading.tagName).toBe('H4');
	expect(element.getAttribute('aria-labelledby')).toBe(heading.id);
	await expect
		.element(screen.getByRole('heading', { level: 4, name: 'Bank connection needs attention' }))
		.toBeInTheDocument();
});

test('exposes every variant independently of the announcement', async () => {
	for (const variant of variants) {
		const screen = await render(BannerTestHost, { variant, announcement: 'assertive' });

		expect(banner(screen)).toHaveAttribute('data-variant', variant);
		expect(banner(screen)).toHaveAttribute('role', 'alert');
		screen.unmount();
	}
});

test('keeps the live region mounted and its name current while the title changes', async () => {
	const screen = await render(BannerTestHost, { announcement: 'polite' });
	const element = banner(screen);
	const labelledby = element.getAttribute('aria-labelledby');

	await screen.rerender({ announcement: 'polite', heading: 'Reconnected' });

	expect(banner(screen)).toBe(element);
	expect(element.getAttribute('aria-labelledby')).toBe(labelledby);
	expect(screen.getByRole('status', { name: 'Reconnected' }).element()).toBe(element);
});

test('follows a parent changing announcement, variant, icon and actions after mount', async () => {
	const screen = await render(BannerTestHost, {
		variant: 'info',
		announcement: 'none',
		withIcon: false,
		withActions: false
	});
	const element = banner(screen);

	await screen.rerender({
		variant: 'danger',
		announcement: 'assertive',
		withIcon: true,
		withActions: true
	});

	expect(banner(screen)).toBe(element);
	expect(element).toHaveAttribute('data-variant', 'danger');
	expect(element).toHaveAttribute('role', 'alert');
	expect(element).toHaveAttribute('aria-labelledby');
	expect(element).toHaveAttribute('data-has-icon', '');
	expect(element.querySelector('[data-ui-banner-actions]')).not.toBeNull();

	await screen.rerender({ announcement: 'none', withIcon: false, withActions: false });

	expect(element).not.toHaveAttribute('role');
	expect(element).not.toHaveAttribute('aria-labelledby');
	expect(element).not.toHaveAttribute('data-has-icon');
});

test('forwards class, attributes and attachments to the root and renders no dismiss control', async () => {
	const onattach = vi.fn();
	const screen = await render(BannerTestHost, { onattach });
	const element = banner(screen);

	expect(element).toHaveAttribute('id', 'connection-banner');
	expect(element).toHaveAttribute('data-attached', '');
	expect(element).toHaveClass('consumer-banner', { exact: true });
	expect(element.querySelectorAll('button')).toHaveLength(1);
	expect(onattach).toHaveBeenCalledWith(element);
});
