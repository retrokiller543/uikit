import { expectContract } from '@tosic/uikit-contract/testing';
import { expect, test } from 'vitest';
import { expectForwarded } from '../../test/expect.js';
import { render, renderRoot } from '../../test/render.js';
import { Callout, type CalloutAnnouncement, type CalloutVariant } from './index.js';

const variants: CalloutVariant[] = ['neutral', 'info', 'success', 'warning', 'danger'];
const announcements: [CalloutAnnouncement, string | null][] = [
	['none', null],
	['polite', 'status'],
	['assertive', 'alert']
];
const slots = { default: 'Opening balance updated.' };

test('renders a passive neutral message without an icon by default', async () => {
	const callout = await renderRoot(Callout, { slots });

	expect(callout.localName).toBe('div');
	expect(callout.textContent?.trim()).toBe(slots.default);
	expect(callout.getAttribute('data-variant')).toBe('neutral');
	expect(callout.getAttribute('data-announcement')).toBe('none');
	expect(callout.hasAttribute('role')).toBe(false);
	expect(callout.hasAttribute('aria-live')).toBe(false);
	expect(callout.querySelector('[data-ui-callout-icon]')).toBeNull();
	expectContract(callout, 'callout');
});

test('puts the icon before the message, in its own part', async () => {
	const callout = await renderRoot(Callout, {
		slots: { ...slots, icon: '<svg aria-hidden="true"></svg>' }
	});

	const [icon, content] = callout.children;

	expect(icon.hasAttribute('data-ui-callout-icon')).toBe(true);
	expect(icon.querySelector('svg')).not.toBeNull();
	expect(content.hasAttribute('data-ui-callout-content')).toBe(true);
	expectContract(callout, 'callout');
});

test.each(variants)('exposes the variant %s as data-variant', async (variant) => {
	const callout = await renderRoot(Callout, { slots, props: { variant } });

	expect(callout.getAttribute('data-variant')).toBe(variant);
	expectContract(callout, 'callout');
});

test.each(announcements)('announces %s with the role %s', async (announcement, role) => {
	const callout = await renderRoot(Callout, { slots, props: { announcement } });

	expect(callout.getAttribute('role')).toBe(role);
	expect(callout.getAttribute('aria-live')).toBe(role && announcement);
	expect(callout.getAttribute('aria-atomic')).toBe(role && 'true');
	expectContract(callout, 'callout');
});

test('forwards class and attributes to the root and leaves slot out', async () => {
	await expectForwarded(Callout, { slots });
});

test('leaves out a blank icon', async () => {
	const callout = await renderRoot(Callout, { slots: { ...slots, icon: ' <!-- none --> ' } });

	expect(callout.querySelector('[data-ui-callout-icon]')).toBeNull();
});

test.each([{}, { default: '  ' }])(
	'renders an empty polite region without a message: %o',
	async (empty) => {
		const callout = await renderRoot(Callout, {
			slots: empty,
			props: { announcement: 'polite' }
		});

		expect(callout.getAttribute('role')).toBe('status');
		expect(callout.querySelector('[data-ui-callout-content]')?.innerHTML).toBe('');
		expectContract(callout, 'callout');
	}
);

test.each(['none', 'assertive'])('throws without a message when announcing %s', async (each) => {
	for (const empty of [{}, { default: '  ' }]) {
		await expect(render(Callout, { slots: empty, props: { announcement: each } })).rejects.toThrow(
			'Callout: content is required between its tags.'
		);
	}
});
