import { expectContract } from '@tosic/uikit-contract/testing';
import { expect, test } from 'vitest';
import { expectForwarded } from '../../test/expect.js';
import { render, renderRoot } from '../../test/render.js';
import { Banner, type BannerAnnouncement } from './index.js';

const announced: [BannerAnnouncement, string][] = [
	['polite', 'status'],
	['assertive', 'alert']
];
const title = 'Bank connection needs attention';
const slots = { default: '<p>Reconnect the account.</p>' };
const props = { title };

test('renders the title and body without the optional parts', async () => {
	const banner = await renderRoot(Banner, { slots, props });

	const heading = banner.querySelector('[data-ui-banner-title]')!;

	expect(heading.localName).toBe('h2');
	expect(heading.textContent?.trim()).toBe(title);
	expect(banner.querySelector('[data-ui-banner-body]')?.innerHTML.trim()).toBe(slots.default);
	expect(banner.querySelector('[data-ui-banner-icon], [data-ui-banner-actions]')).toBeNull();
	expect(banner.hasAttribute('data-has-icon')).toBe(false);
	expect(banner.getAttribute('data-variant')).toBe('neutral');
	expect(banner.getAttribute('data-announcement')).toBe('none');
	expect(banner.hasAttribute('role')).toBe(false);
	expect(banner.hasAttribute('aria-labelledby')).toBe(false);
	expect(banner.querySelector('button')).toBeNull();
	expectContract(banner, 'banner');
});

test('renders the icon and actions from their slots and marks the icon', async () => {
	const banner = await renderRoot(Banner, {
		props,
		slots: {
			...slots,
			icon: '<svg aria-hidden="true"></svg>',
			actions: '<button type="button">Reconnect</button>'
		}
	});

	expect(banner.getAttribute('data-has-icon')).toBe('');
	expect(banner.querySelector('[data-ui-banner-icon] svg')).not.toBeNull();
	expect(banner.querySelector('[data-ui-banner-actions] button')).not.toBeNull();
	expectContract(banner, 'banner');
});

test('takes a title with phrasing content from the slot', async () => {
	const banner = await renderRoot(Banner, {
		slots: { ...slots, title: 'Payment <em>failed</em>' }
	});

	const heading = banner.querySelector('[data-ui-banner-title]')!;

	expect(heading.querySelector('em')?.textContent).toBe('failed');
});

test.each([2, 3, 4, 5, 6] as const)('renders the title at heading level %i', async (level) => {
	const banner = await renderRoot(Banner, { slots, props: { title, headingLevel: level } });

	expect(banner.querySelector('[data-ui-banner-title]')?.localName).toBe(`h${level}`);
});

test.each(announced)('names a %s announcement by its title', async (announcement, role) => {
	const banner = await renderRoot(Banner, { slots, props: { title, announcement } });

	const heading = banner.querySelector('[data-ui-banner-title]')!;

	expect(banner.getAttribute('role')).toBe(role);
	expect(banner.getAttribute('aria-live')).toBe(announcement);
	expect(heading.id).toMatch(/^ui-banner-\d+-title$/);
	expect(banner.getAttribute('aria-labelledby')).toBe(heading.id);
	expectContract(banner, 'banner');
});

test('forwards class and attributes to the root and leaves slot out', async () => {
	const banner = await expectForwarded(Banner, { slots, props });

	expect(banner.hasAttribute('title')).toBe(false);
	expect(banner.querySelector('[data-ui-banner-title]')?.id).toBe(`${banner.id}-title`);
});

test('leaves out blank optional content', async () => {
	const banner = await renderRoot(Banner, {
		props,
		slots: { ...slots, icon: ' ', actions: '<!-- none -->' }
	});

	expect(banner.querySelector('[data-ui-banner-icon], [data-ui-banner-actions]')).toBeNull();
	expect(banner.hasAttribute('data-has-icon')).toBe(false);
});

test.each([undefined, '', '  '])('throws without a title: %o', async (blank) => {
	await expect(render(Banner, { slots, props: { title: blank } })).rejects.toThrow(
		'Banner: "title" is required.'
	);
});

test('throws when the title is a prop and a slot', async () => {
	await expect(render(Banner, { props, slots: { ...slots, title } })).rejects.toThrow(
		'Banner: pass "title" as a prop or as a slot, not both.'
	);
});

test.each([{}, { default: '  ' }])(
	'renders an empty polite body without content: %o',
	async (empty) => {
		const banner = await renderRoot(Banner, {
			slots: empty,
			props: { title, announcement: 'polite' }
		});

		expect(banner.getAttribute('role')).toBe('status');
		expect(banner.querySelector('[data-ui-banner-body]')?.innerHTML).toBe('');
		expectContract(banner, 'banner');
	}
);

test.each(['none', 'assertive'])('throws without a body when announcing %s', async (each) => {
	for (const empty of [{}, { default: '  ' }]) {
		await expect(
			render(Banner, { slots: empty, props: { title, announcement: each } })
		).rejects.toThrow('Banner: content is required between its tags.');
	}
});
