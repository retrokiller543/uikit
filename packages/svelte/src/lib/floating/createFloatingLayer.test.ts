import { afterEach, expect, test, vi } from 'vitest';
import { createFloatingLayer } from './createFloatingLayer.js';

const frame = () => new Promise((resolve) => requestAnimationFrame(() => setTimeout(resolve)));

afterEach(() => {
	vi.restoreAllMocks();
	document.querySelectorAll('[data-test-floating]').forEach((element) => element.remove());
});

function setup(content: string): { anchor: HTMLButtonElement; layer: HTMLElement } {
	const anchor = document.createElement('button');
	const layer = document.createElement('div');

	anchor.textContent = 'Anchor';
	layer.dataset.uiFloatingLayer = '';
	layer.innerHTML = `<div data-ui-floating-content>${content}</div><span data-ui-floating-arrow></span>`;
	anchor.dataset.testFloating = '';
	layer.dataset.testFloating = '';
	document.body.append(anchor, layer);

	return { anchor, layer };
}

test('shows an element as a positioned popover and hides it again', () => {
	const { anchor, layer } = setup('Hello');
	const controller = createFloatingLayer(layer);

	controller.update({ anchor, mode: 'manual', placement: 'bottom' });

	expect(layer.matches(':popover-open')).toBe(true);
	expect(layer.getAttribute('popover')).toBe('manual');
	expect(layer.dataset.placement).toBe('bottom');
	expect(layer.hasAttribute('data-ready')).toBe(true);

	controller.update({ anchor, mode: 'manual', open: false });

	expect(layer.matches(':popover-open')).toBe(false);
	expect(layer.hasAttribute('data-ready')).toBe(false);

	controller.destroy();
});

test('constrains the content child as the scroller without clipping the arrow', () => {
	const { anchor, layer } = setup('<div style="height: 500px">Tall</div>');
	const controller = createFloatingLayer(layer);

	controller.update({ anchor, maxHeight: 120 });

	const content = layer.querySelector<HTMLElement>('[data-ui-floating-content]')!;

	expect(layer.hasAttribute('data-scroll')).toBe(true);
	expect(content.getBoundingClientRect().height).toBe(120);
	expect(getComputedStyle(content).overflow).toBe('auto');
	expect(getComputedStyle(layer).overflow).toBe('visible');

	controller.destroy();
});

test('limits width to the viewport minus its padding, with no fixed gutter', () => {
	const { anchor, layer } = setup(`<p style="width: ${window.innerWidth * 2}px">Wide</p>`);
	const controller = createFloatingLayer(layer);

	layer.style.border = '0';
	layer.style.padding = '0';
	controller.update({ anchor, viewportPadding: 0, maxWidth: '100000px' });

	expect(layer.getBoundingClientRect().width).toBe(window.innerWidth);

	controller.destroy();
});

test('stays hidden without an anchor and does nothing once destroyed', () => {
	const { anchor, layer } = setup('Hello');
	const controller = createFloatingLayer(layer);

	controller.update({ anchor: undefined });
	expect(layer.matches(':popover-open')).toBe(false);

	controller.destroy();
	controller.update({ anchor });
	expect(layer.matches(':popover-open')).toBe(false);
});

test('hides a layer that has no popover attribute yet, as server-rendered markup', () => {
	const { layer } = setup('Hello');

	expect(layer.hasAttribute('popover')).toBe(false);
	expect(getComputedStyle(layer).display).toBe('none');
});

test('switches mode while open without closing or reporting a dismissal', () => {
	const { anchor, layer } = setup('Hello');
	const controller = createFloatingLayer(layer);
	const dismissals: string[] = [];
	const onDismiss = (source: string) => dismissals.push(source);

	controller.update({ anchor, onDismiss });
	controller.update({ anchor, mode: 'manual', onDismiss });

	expect(layer.getAttribute('popover')).toBe('manual');
	expect(layer.matches(':popover-open')).toBe(true);
	expect(layer.hasAttribute('data-ready')).toBe(true);
	expect(dismissals).toEqual([]);

	controller.destroy();
});

test('follows a new anchor while open, including its later size changes', async () => {
	const { anchor, layer } = setup('Hello');
	const other = document.createElement('div');
	const controller = createFloatingLayer(layer);
	const unobserve = vi.spyOn(ResizeObserver.prototype, 'unobserve');

	other.dataset.testFloating = '';
	other.style.cssText = 'position: fixed; left: 300px; top: 40px; width: 40px; height: 20px';
	document.body.append(other);
	controller.update({ anchor, placement: 'bottom', offset: 0 });
	await frame();
	controller.update({ anchor: other, placement: 'bottom', offset: 0 });

	expect(layer.getBoundingClientRect().top).toBe(60);
	expect(unobserve).toHaveBeenCalledExactlyOnceWith(anchor);

	// Wait out the observer's first report, so only the resize below can move the layer.
	await frame();
	other.style.height = '80px';
	await expect.poll(() => layer.getBoundingClientRect().top).toBe(120);

	controller.destroy();
});
