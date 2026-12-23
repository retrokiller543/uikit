import { expectContract } from '@tosic/uikit-contract/testing';
import { expect, test } from 'vitest';
import { render, renderRoot } from '../../test/render.js';
import { EmptyState } from './index.js';

const title = 'No transactions yet';
const props = { title };
const optional = '[data-ui-empty-state-illustration], [data-ui-empty-state-description]';
const actionsPart = '[data-ui-empty-state-actions]';

test('renders only the title, without a role or live region', async () => {
	const state = await renderRoot(EmptyState, { props });

	const heading = state.querySelector('[data-ui-empty-state-title]')!;

	expect(state.localName).toBe('div');
	expect(heading.localName).toBe('h2');
	expect(heading.textContent?.trim()).toBe(title);
	expect(state.querySelector(`${optional}, ${actionsPart}`)).toBeNull();
	expect(state.hasAttribute('role')).toBe(false);
	expect(state.hasAttribute('aria-live')).toBe(false);
	expect(state.hasAttribute('title')).toBe(false);
	expectContract(state, 'empty-state');
});

test('renders every part, with the illustration hidden from assistive technology', async () => {
	const state = await renderRoot(EmptyState, {
		props,
		slots: {
			illustration: '<svg></svg>',
			description: '<p>Import a statement.</p>',
			actions: '<button type="button">Add</button>'
		}
	});

	const [illustration, content, actions] = state.children;

	expect(illustration.getAttribute('aria-hidden')).toBe('true');
	expect(illustration.querySelector('svg')).not.toBeNull();
	expect(content.querySelector('[data-ui-empty-state-description] p')).not.toBeNull();
	expect(actions.querySelector('button')).not.toBeNull();
	expectContract(state, 'empty-state');
});

test('takes a title with phrasing content from the slot', async () => {
	const state = await renderRoot(EmptyState, { slots: { title: 'No <em>matches</em>' } });

	expect(state.querySelector('[data-ui-empty-state-title] em')?.textContent).toBe('matches');
});

test.each([2, 3, 4, 5, 6] as const)('renders the title at heading level %i', async (level) => {
	const state = await renderRoot(EmptyState, { props: { title, headingLevel: level } });

	expect(state.querySelector('[data-ui-empty-state-title]')?.localName).toBe(`h${level}`);
});

test('forwards class and attributes to the root and leaves slot out', async () => {
	const state = await renderRoot(EmptyState, {
		props: { title, id: 'empty', class: 'custom-empty', 'data-row': '1', slot: 'aside' }
	});

	expect(state.id).toBe('empty');
	expect(state.className).toBe('custom-empty');
	expect(state.getAttribute('data-row')).toBe('1');
	expect(state.hasAttribute('slot')).toBe(false);
});

test('leaves out blank optional content', async () => {
	const state = await renderRoot(EmptyState, {
		props,
		slots: { illustration: ' ', description: '<!-- none -->', actions: '' }
	});

	expect(state.querySelector(`${optional}, ${actionsPart}`)).toBeNull();
});

test.each([undefined, '', '  '])('throws without a title: %o', async (blank) => {
	await expect(render(EmptyState, { props: { title: blank } })).rejects.toThrow(
		'EmptyState: "title" is required.'
	);
});

test('throws when the title is a prop and a slot', async () => {
	await expect(render(EmptyState, { props, slots: { title } })).rejects.toThrow(
		'EmptyState: pass "title" as a prop or as a slot, not both.'
	);
});
