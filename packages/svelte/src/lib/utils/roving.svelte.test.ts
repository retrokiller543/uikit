import { afterEach, expect, test } from 'vitest';
import { RovingModel } from './roving.svelte.js';

type Item = { id: string; disabled?: boolean };

const container = document.createElement('div');
document.body.append(container);
afterEach(() => container.replaceChildren());

/** A model over `items`, with a registered button for each, laid out in `dir`. */
function setup(
	items: Item[],
	{ orientation = 'horizontal' as 'horizontal' | 'vertical', dir = 'ltr' } = {}
) {
	const model = new RovingModel<Item>({
		items: () => items,
		isEnabled: (item) => !item.disabled,
		orientation: () => orientation
	});
	const buttons = new Map(
		items.map((item) => {
			const button = document.createElement('button');

			container.append(button);
			model.register(item.id, button);

			return [item.id, button];
		})
	);
	const press = (from: string, key: string, init: KeyboardEventInit = {}) => {
		const button = buttons.get(from)!;
		const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...init });

		button.addEventListener(
			'keydown',
			(e) =>
				model.keydown(
					items.find((i) => i.id === from)!,
					e as never
				),
			{
				once: true
			}
		);
		button.dispatchEvent(event);

		return event;
	};
	const focused = () => [...buttons].find(([, button]) => button === document.activeElement)?.[0];

	container.dir = dir;

	return { model, buttons, press, focused };
}

const abc = () => [{ id: 'a' }, { id: 'b' }, { id: 'c' }];

test('horizontal arrows move and wrap', () => {
	const { buttons, press, focused } = setup(abc());

	buttons.get('a')!.focus();
	press('a', 'ArrowRight');
	expect(focused()).toBe('b');
	press('b', 'ArrowLeft');
	press('a', 'ArrowLeft');
	expect(focused()).toBe('c');
	press('c', 'ArrowRight');
	expect(focused()).toBe('a');
	press('a', 'ArrowDown');
	expect(focused()).toBe('a');
});

test('horizontal arrows follow right-to-left', () => {
	const { buttons, press, focused } = setup(abc(), { dir: 'rtl' });

	buttons.get('a')!.focus();
	press('a', 'ArrowLeft');
	expect(focused()).toBe('b');
	press('b', 'ArrowRight');
	expect(focused()).toBe('a');
});

test('vertical arrows move and wrap, and ignore the horizontal keys', () => {
	const { buttons, press, focused } = setup(abc(), { orientation: 'vertical' });

	buttons.get('a')!.focus();
	press('a', 'ArrowDown');
	expect(focused()).toBe('b');
	press('b', 'ArrowUp');
	press('a', 'ArrowUp');
	expect(focused()).toBe('c');
	press('c', 'ArrowRight');
	expect(focused()).toBe('c');
});

test('Home and End go to the first and last enabled item, skipping disabled ones', () => {
	const { buttons, press, focused } = setup([
		{ id: 'a', disabled: true },
		{ id: 'b' },
		{ id: 'c' },
		{ id: 'd', disabled: true }
	]);

	buttons.get('c')!.focus();
	press('c', 'Home');
	expect(focused()).toBe('b');
	press('b', 'End');
	expect(focused()).toBe('c');
});

test('a move wraps over the enabled items only', () => {
	const { buttons, press, focused } = setup([
		{ id: 'a' },
		{ id: 'b', disabled: true },
		{ id: 'c' }
	]);

	buttons.get('a')!.focus();
	press('a', 'ArrowRight');
	expect(focused()).toBe('c');
	press('c', 'ArrowRight');
	expect(focused()).toBe('a');
});

test('a move from an id that is not an item starts at the end it faces', () => {
	const { model, buttons, focused } = setup([
		{ id: 'a' },
		{ id: 'x', disabled: true },
		{ id: 'c' }
	]);

	buttons.get('x')!.removeAttribute('disabled');
	model.move('missing', 'next');
	expect(focused()).toBe('a');
	model.move('missing', 'previous');
	expect(focused()).toBe('c');
});

test('a key with Alt, Ctrl or Meta asks for no move, unless the caller handles modifiers', () => {
	const { model, buttons, press, focused } = setup(abc());
	const event = (init: KeyboardEventInit) =>
		new KeyboardEvent('keydown', { key: 'ArrowRight', ...init });

	buttons.get('a')!.focus();
	press('a', 'ArrowRight', { altKey: true });
	expect(focused()).toBe('a');
	expect(model.direction(event({ ctrlKey: true }), container)).toBeUndefined();
	expect(model.direction(event({ altKey: true }), container, true)).toBe('next');
	expect(model.direction(new KeyboardEvent('keydown', { key: 'a' }), container)).toBeUndefined();
});

test('the nearest enabled item is the one at the index, else after it, else before it', () => {
	const { model } = setup([
		{ id: 'a' },
		{ id: 'b', disabled: true },
		{ id: 'c' },
		{ id: 'd', disabled: true }
	]);

	expect(model.nearestEnabled(1)?.id).toBe('c');
	expect(model.nearestEnabled(3)?.id).toBe('c');
	expect(model.nearestEnabled(99)?.id).toBe('c');
	expect(model.nearestEnabled(-4)?.id).toBe('a');
	expect(setup([{ id: 'x', disabled: true }]).model.nearestEnabled(0)).toBeUndefined();
});

test('refocus focuses an item quietly and a cleanup unregisters its element', () => {
	const { model, buttons, focused } = setup(abc());
	const seen: boolean[] = [];
	const unregister = model.register('z', document.createElement('button'));

	buttons.get('b')!.addEventListener('focus', () => seen.push(model.quiet));
	model.refocus('b');
	expect(focused()).toBe('b');
	expect(seen).toEqual([true]);
	expect(model.quiet).toBe(false);
	unregister();
	expect(model.element('z')).toBeUndefined();
	model.refocus('missing');
	model.focus('missing');
});

test('focus calls beforeFocus only when it moves focus', () => {
	let calls = 0;
	const model = new RovingModel<Item>({
		items: () => [{ id: 'a' }],
		isEnabled: () => true,
		orientation: () => 'horizontal',
		beforeFocus: () => calls++
	});
	const button = document.createElement('button');

	container.append(button);
	model.register('a', button);
	model.focus('a');
	model.focus('a');
	expect(calls).toBe(1);
});

test('a move from a focused item that is not enabled goes to its neighbours, wrapping', () => {
	const items = [
		{ id: 'a' },
		{ id: 'b', disabled: true },
		{ id: 'c' },
		{ id: 'd', disabled: true }
	];
	const { model, focused } = setup(items);

	model.move('b', 'next');
	expect(focused()).toBe('c');
	model.move('b', 'previous');
	expect(focused()).toBe('a');
	model.move('d', 'next');
	expect(focused()).toBe('a');
	model.move('a', 'next');
	model.move('d', 'previous');
	expect(focused()).toBe('c');
});

test('tabStop is the current item when it is enabled', () => {
	const { model } = setup(abc());

	expect(model.tabStop('b')).toBe('b');
});

test('tabStop is the first enabled item for an undefined or unknown id when nothing has settled', () => {
	const { model } = setup([{ id: 'a', disabled: true }, { id: 'b' }, { id: 'c' }]);

	expect(model.tabStop(undefined)).toBe('b');
	expect(model.tabStop('missing')).toBe('b');
});

test('tabStop falls back to the item nearest the settled index when the current one is disabled', () => {
	const items: Item[] = [{ id: 'a' }, { id: 'b' }, { id: 'c' }, { id: 'd' }];
	const { model } = setup(items);

	model.settle('c');
	items[2].disabled = true;
	expect(model.tabStop('c')).toBe('d');
	items[3].disabled = true;
	expect(model.tabStop('c')).toBe('b');
});

test('tabStop falls back to the item nearest the settled index when the current one is removed', () => {
	const items: Item[] = [{ id: 'a' }, { id: 'b' }, { id: 'c' }, { id: 'd' }];
	const { model } = setup(items);

	model.settle('b');
	items.splice(1, 1);
	expect(model.tabStop('b')).toBe('c');
});

test('settle tells whether the id is an item, and an unknown id keeps the previous index', () => {
	const items: Item[] = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];
	const { model } = setup(items);

	expect(model.settle('c')).toBe(true);
	expect(model.settle('missing')).toBe(false);
	expect(model.settle(undefined)).toBe(false);
	items.pop();
	expect(model.tabStop('c')).toBe('b');
});
