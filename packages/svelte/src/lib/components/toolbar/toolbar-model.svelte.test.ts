import { afterEach, expect, test } from 'vitest';
import { ToolbarModel } from './toolbar-model.svelte.js';
import type { ToolbarItem } from './types.js';

const items: ToolbarItem[] = [
	{ id: 'a', label: 'Alpha' },
	{ id: 'b', label: 'Beta' }
];

afterEach(() => {
	document.body.replaceChildren();
});

function setUp() {
	const root = document.createElement('div');
	const outside = document.createElement('button');
	const model = new ToolbarModel<ToolbarItem>({
		items: () => items,
		orientation: () => 'horizontal'
	});

	document.body.append(root, outside);

	return { root, outside, model, stop: model.track(root) };
}

function addButton(root: HTMLElement): HTMLButtonElement {
	const button = document.createElement('button');

	root.append(button);

	return button;
}

test('focus owed to a tab stop that is not registered yet goes to it once it registers', () => {
	const { root, model, stop } = setUp();
	const gone = addButton(root);

	gone.focus();
	gone.remove();
	model.restore();

	const next = addButton(root);

	model.register('a', next);
	expect(document.activeElement).toBe(next);
	stop();
});

test('focus owed is dropped once focus goes to a control outside the toolbar', () => {
	const { root, outside, model, stop } = setUp();
	const gone = addButton(root);

	gone.focus();
	gone.remove();
	model.restore();
	outside.focus();
	model.register('a', addButton(root));
	expect(document.activeElement).toBe(outside);
	stop();
});

test('focus owed is dropped when an outside control took focus and then blurred to the body', () => {
	const { root, outside, model, stop } = setUp();
	const gone = addButton(root);

	gone.focus();
	gone.remove();
	model.restore();
	outside.focus();
	outside.blur();
	model.register('a', addButton(root));
	expect(document.activeElement).toBe(document.body);
	stop();
});

test('restore takes nothing after an outside control took focus and blurred to the body', () => {
	const { root, outside, model, stop } = setUp();
	const inside = addButton(root);

	const unregister = model.register('a', inside);

	inside.focus();
	inside.remove();
	unregister();
	outside.focus();
	outside.blur();
	model.register('a', addButton(root));
	model.restore();
	expect(document.activeElement).toBe(document.body);
	stop();
});

test('restore leaves focus on a control outside the toolbar, even right after a focus loss inside', () => {
	const { root, outside, model, stop } = setUp();
	const inside = addButton(root);

	model.register('a', inside);
	inside.focus();
	outside.focus();
	model.restore();
	expect(document.activeElement).toBe(outside);
	stop();
});
