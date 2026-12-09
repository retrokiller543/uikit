import { createRawSnippet } from 'svelte';
import { afterEach, expect, test } from 'vitest';
import { createFloatingLayer } from './createFloatingLayer.js';

afterEach(() => {
	document
		.querySelectorAll('[data-ui-floating-layer], [data-test-anchor]')
		.forEach((element) => element.remove());
});

test('mounts arbitrary interactive content through the shared controller', async () => {
	const anchor = document.createElement('button');
	anchor.dataset.testAnchor = '';
	document.body.append(anchor);
	const content = createRawSnippet(() => ({
		render: () => '<div><p>Choose an action</p><button type="button">Confirm</button></div>'
	}));
	const layer = createFloatingLayer({
		anchor,
		content,
		role: 'dialog',
		kind: 'popover',
		placement: 'bottom',
		interactive: true
	});

	layer.show();

	expect(layer.open).toBe(true);
	expect(layer.element?.getAttribute('role')).toBe('dialog');
	expect(layer.element?.dataset.kind).toBe('popover');
	expect(layer.element?.dataset.interactive).toBe('true');
	expect(layer.element?.querySelector('button')?.textContent).toBe('Confirm');
	expect(getComputedStyle(layer.element!).pointerEvents).toBe('auto');

	layer.hide();

	expect(layer.open).toBe(false);
	expect(document.querySelector('[data-ui-floating-layer]')).toBeNull();
});

test('constrains one dedicated content scroller without clipping the arrow', () => {
	const anchor = document.createElement('button');
	anchor.dataset.testAnchor = '';
	document.body.append(anchor);
	const content = createRawSnippet(() => ({
		render: () => '<div style="height: 500px">Tall</div>'
	}));
	const layer = createFloatingLayer({
		anchor,
		content,
		kind: 'menu',
		maxHeight: 120,
		interactive: true
	});

	layer.show();

	const scroller = layer.element?.querySelector<HTMLElement>('[data-ui-floating-content]');
	const arrow = layer.element?.querySelector<HTMLElement>('[data-ui-floating-arrow]');

	expect(scroller?.style.getPropertyValue('--_floating-max-height')).toBe('120px');
	expect(scroller?.style.getPropertyValue('--_floating-available-height')).not.toBe('');
	expect(getComputedStyle(scroller!).overflow).toBe('auto');
	expect(getComputedStyle(layer.element!).overflow).not.toBe('auto');
	expect(arrow).not.toBeNull();

	layer.destroy();
});

test('limits width to the viewport minus its padding, with no fixed gutter', async () => {
	const anchor = document.createElement('button');
	anchor.dataset.testAnchor = '';
	document.body.append(anchor);
	const content = createRawSnippet(() => ({
		render: () => `<p style="width: ${window.innerWidth * 2}px">Wide content</p>`
	}));
	const layer = createFloatingLayer({
		anchor,
		content,
		role: 'tooltip',
		kind: 'tooltip',
		viewportPadding: 0,
		maxWidth: '100000px'
	});

	layer.show();
	await expect.poll(() => layer.element?.hasAttribute('data-ready')).toBe(true);

	expect(layer.element!.getBoundingClientRect().width).toBe(window.innerWidth);

	layer.hide();
});
