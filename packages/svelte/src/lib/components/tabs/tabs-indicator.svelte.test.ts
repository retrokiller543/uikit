import { flushSync } from 'svelte';
import { afterEach, expect, test } from 'vitest';
import { createTabsIndicator } from './tabs-indicator.svelte.js';

let cleanup: (() => void) | undefined;

afterEach(() => {
	cleanup?.();
	document.body.replaceChildren();
});

function fixture() {
	const list = document.createElement('div');
	const tabs = ['A', 'B'].map((text) => {
		const tab = document.createElement('button');
		tab.textContent = text;
		tab.style.width = text === 'A' ? '80px' : '120px';
		list.append(tab);
		return tab;
	});
	const indicator = document.createElement('div');

	list.style.cssText = 'display: flex; position: relative; border-left: 5px solid; padding: 3px';
	indicator.hidden = true;
	list.append(indicator);
	document.body.append(list);

	let selected = $state<HTMLElement | undefined>(tabs[1]);
	const controller = createTabsIndicator(() => selected);

	cleanup = $effect.root(() => {
		$effect(() => controller.attach(indicator));
	});
	flushSync();

	return {
		controller,
		indicator,
		tabs,
		select: (tab: HTMLElement | undefined) => {
			selected = tab;
			flushSync();
		}
	};
}

const read = (element: HTMLElement, name: string) =>
	element.style.getPropertyValue(`--ui-tabs-indicator-${name}`);

test('measures the selected tab inside the list’s border', () => {
	const { indicator } = fixture();

	expect(indicator.hidden).toBe(false);
	expect(read(indicator, 'x')).toBe('83px');
	expect(read(indicator, 'y')).toBe('3px');
	expect(read(indicator, 'width')).toBe('120px');
});

test('remeasures when the selection changes, and hides without one', () => {
	const { indicator, tabs, select } = fixture();

	select(tabs[0]);
	expect(read(indicator, 'x')).toBe('3px');
	expect(read(indicator, 'width')).toBe('80px');

	select(undefined);
	expect(indicator.hidden).toBe(true);
});

test('snap remeasures at once and sets data-snap until the next frame', async () => {
	const { controller, indicator, tabs } = fixture();

	tabs[0].style.width = '50px';
	controller.snap();
	expect(indicator).toHaveAttribute('data-snap');
	expect(read(indicator, 'x')).toBe('53px');

	await new Promise(requestAnimationFrame);
	expect(indicator).not.toHaveAttribute('data-snap');
});

test('stops measuring once detached', () => {
	const { controller, indicator, tabs } = fixture();

	cleanup?.();
	cleanup = undefined;
	tabs[0].style.width = '10px';
	controller.snap();
	expect(indicator).not.toHaveAttribute('data-snap');
	expect(read(indicator, 'x')).toBe('83px');
});
