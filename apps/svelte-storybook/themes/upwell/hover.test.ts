import { mount, unmount } from 'svelte';
import { afterEach, describe, expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import './index.css';
import Fixture from './hover-fixture.svelte';

// The theme's hover rules live in a cascade layer under a base `button:hover` rule, so a selector
// that stops matching the markup, or loses on specificity, shows up here as a hover that changes
// nothing. Each case hovers a real element and compares computed styles before and after.

const watched = [
	'backgroundColor',
	'color',
	'borderColor',
	'outlineStyle',
	'textDecorationLine'
] as const;

const look = (element: Element) => {
	const style = getComputedStyle(element);
	return watched.map((property) => style[property]).join(' | ');
};

const settle = () => new Promise((resolve) => setTimeout(resolve, 200));

async function hoverChanges(element: Element) {
	await userEvent.unhover(document.body);
	await settle();
	const before = look(element);
	await userEvent.hover(element);
	await settle();
	const after = look(element);
	await userEvent.unhover(document.body);
	return { before, after };
}

let app: object | undefined;

afterEach(() => {
	if (app) void unmount(app);
	app = undefined;
	document.body.replaceChildren();
	delete document.documentElement.dataset.theme;
});

const targets: Record<string, string> = {
	'primary button': "[data-ui-button][data-variant='primary']",
	'secondary button': "[data-ui-button][data-variant='secondary']:not(:disabled, [aria-disabled])",
	'ghost button': "[data-ui-button][data-variant='ghost']",
	'danger button': "[data-ui-button][data-variant='danger']",
	tab: '[data-ui-tabs-tab]:not([data-selected])',
	'nav item': '[data-ui-nav-item]:not([data-current]) > [data-ui-nav-link]',
	'accordion trigger': '[data-ui-accordion-trigger]',
	'page button': '[data-ui-pagination-page]:not([data-current])',
	'table sort button': '[data-ui-table-sort]',
	'activatable table row': '[data-ui-table-row][data-activatable]:not([data-selected])',
	'selected activatable table row': '[data-ui-table-row][data-activatable][data-selected]',
	'table row checkbox': '[data-ui-table-select] > [data-ui-checkbox]',
	'data view handle': '[data-ui-data-view-handle]',
	'filter trigger': '[data-ui-filter-bar-trigger]',
	'filter clear button': '[data-ui-filter-bar-clear]',
	'filter reset': '[data-ui-filter-bar-reset]',
	checkbox: '[data-ui-checkbox-label]'
};

// The halo of a checkbox sits on its control, so the control is watched while the checkbox, or its
// label, is hovered.
const watchedControl = new Set([
	'[data-ui-checkbox-label]',
	'[data-ui-table-select] > [data-ui-checkbox]'
]);

describe.each(['deepwater-light', 'deepwater-dark'])('hover in %s', (theme) => {
	const setup = () => {
		document.documentElement.dataset.theme = theme;
		app = mount(Fixture, { target: document.body });
	};

	test.each(Object.entries(targets))('%s changes', async (_name, selector) => {
		setup();
		const element = document.querySelector(selector);

		expect(element, selector).not.toBeNull();

		const watchedElement = watchedControl.has(selector)
			? element!.closest('[data-ui-checkbox]')!.querySelector('[data-ui-checkbox-control]')!
			: element!;

		await userEvent.unhover(document.body);
		await settle();
		const before = look(watchedElement);
		await userEvent.hover(element!);
		await settle();
		expect(look(watchedElement)).not.toBe(before);
	});

	test('menu item changes', async () => {
		setup();
		await userEvent.click(
			[...document.querySelectorAll('button')].find((b) => b.textContent === 'Actions')!
		);
		const items = document.querySelectorAll('[data-ui-menu-item]');
		expect(items.length).toBeGreaterThan(1);
		const { before, after } = await hoverChanges(items[1]!);
		expect(after).not.toBe(before);
	});

	// The separator's line is a pseudo-element, which the watched properties of the element miss.
	const line = (element: Element) => getComputedStyle(element, '::before').backgroundColor;

	test('split pane line changes, unless the split pane is disabled', async () => {
		setup();
		const [enabled, disabled] = [...document.querySelectorAll('[data-ui-split-pane-separator]')];

		for (const [separator, changes] of [
			[enabled, true],
			[disabled, false]
		] as const) {
			await userEvent.unhover(document.body);
			await settle();
			const before = line(separator!);
			await userEvent.hover(separator!);
			await settle();
			expect(
				line(separator!) !== before,
				separator!.closest('[data-ui-split-pane]')!.outerHTML
			).toBe(changes);
		}
	});

	test('disabled and busy buttons stay put', async () => {
		setup();
		for (const selector of [
			'[data-ui-button]:disabled',
			"[data-ui-button][aria-disabled='true']"
		]) {
			const element = document.querySelector(selector)!;
			const { before, after } = await hoverChanges(element);
			expect(after, selector).toBe(before);
		}
	});
});
