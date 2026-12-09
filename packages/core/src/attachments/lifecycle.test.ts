import { afterEach, expect, test, vi } from 'vitest';
import { autofocus } from './autofocus.js';
import { focusWithin } from './focusWithin.js';
import { createHoverIntent } from './hoverIntent.js';
import { shortcut } from './shortcut.js';

const mounted: Element[] = [];

function mount<T extends HTMLElement>(element: T): T {
	document.body.append(element);
	mounted.push(element);

	return element;
}

function cleanup(result: void | (() => void)): void {
	if (typeof result === 'function') result();
}

function pointer(
	element: Element,
	type: 'pointerenter' | 'pointerleave',
	pointerType = 'mouse'
): void {
	element.dispatchEvent(new PointerEvent(type, { pointerType }));
}

afterEach(() => {
	for (const element of mounted.splice(0)) element.remove();
	vi.useRealTimers();
});

test('hover intent coordinates delayed pointer handoff across trigger and content', () => {
	vi.useFakeTimers();
	const onOpen = vi.fn();
	const onClose = vi.fn();
	const intent = createHoverIntent({ onOpen, onClose, openDelay: 20, closeDelay: 30 });
	const trigger = mount(document.createElement('button'));
	const content = mount(document.createElement('div'));
	const detachTrigger = intent.trigger(trigger);
	const detachContent = intent.content(content);

	pointer(trigger, 'pointerenter');
	vi.advanceTimersByTime(19);
	expect(onOpen).not.toHaveBeenCalled();

	vi.advanceTimersByTime(1);
	expect(onOpen).toHaveBeenCalledOnce();
	expect(intent.open).toBe(true);

	pointer(trigger, 'pointerleave');
	pointer(content, 'pointerenter');
	vi.advanceTimersByTime(40);
	expect(onClose).not.toHaveBeenCalled();

	pointer(content, 'pointerleave');
	vi.advanceTimersByTime(30);
	expect(onClose).toHaveBeenCalledOnce();
	expect(intent.open).toBe(false);

	cleanup(detachTrigger);
	cleanup(detachContent);
	intent.destroy();
});

test('hover intent can include focus and ignores touch pointers by default', () => {
	vi.useFakeTimers();
	const onOpen = vi.fn();
	const onClose = vi.fn();
	const intent = createHoverIntent({ onOpen, onClose, openDelay: 0, closeDelay: 0 });
	const trigger = mount(document.createElement('button'));
	const detach = intent.trigger(trigger);

	pointer(trigger, 'pointerenter', 'touch');
	vi.runAllTimers();
	expect(onOpen).not.toHaveBeenCalled();

	trigger.focus();
	vi.runAllTimers();
	expect(onOpen).toHaveBeenCalledOnce();

	trigger.blur();
	vi.runAllTimers();
	expect(onClose).toHaveBeenCalledOnce();

	cleanup(detach);
	intent.destroy();
});

test('focusWithin reports only entry and exit from the attached subtree', () => {
	const onEnter = vi.fn();
	const onLeave = vi.fn();
	const container = mount(document.createElement('div'));
	const first = document.createElement('button');
	const second = document.createElement('button');
	const outside = mount(document.createElement('button'));
	container.append(first, second);
	const detach = focusWithin({ onEnter, onLeave })(container);

	first.focus();
	expect(onEnter).toHaveBeenCalledOnce();

	second.focus();
	expect(onEnter).toHaveBeenCalledOnce();
	expect(onLeave).not.toHaveBeenCalled();

	outside.focus();
	expect(onLeave).toHaveBeenCalledOnce();
	expect(onLeave).toHaveBeenCalledWith(
		expect.objectContaining({ within: false, element: container })
	);

	cleanup(detach);
});

test('autofocus defers focus, prevents scroll, and selects text', async () => {
	const input = mount(document.createElement('input'));
	input.value = 'Homeledger';
	const focusSpy = vi.spyOn(input, 'focus');
	const selectSpy = vi.spyOn(input, 'select');
	const detach = autofocus({ select: true })(input);

	expect(focusSpy).not.toHaveBeenCalled();
	await Promise.resolve();

	expect(focusSpy).toHaveBeenCalledWith({ preventScroll: true });
	expect(selectSpy).toHaveBeenCalledOnce();

	cleanup(detach);
});

test('autofocus cleanup cancels deferred focus', async () => {
	const input = mount(document.createElement('input'));
	const focusSpy = vi.spyOn(input, 'focus');
	const detach = autofocus()(input);

	cleanup(detach);
	await Promise.resolve();

	expect(focusSpy).not.toHaveBeenCalled();
});

test('shortcut matches focus-scoped chords and ignores editable targets', () => {
	const handler = vi.fn();
	const container = mount(document.createElement('div'));
	const button = document.createElement('button');
	const input = document.createElement('input');
	container.append(button, input);
	const detach = shortcut('Ctrl+K', handler)(container);

	const buttonEvent = new KeyboardEvent('keydown', {
		key: 'k',
		ctrlKey: true,
		bubbles: true,
		cancelable: true
	});
	button.dispatchEvent(buttonEvent);
	expect(handler).toHaveBeenCalledOnce();
	expect(buttonEvent.defaultPrevented).toBe(true);

	input.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true }));
	expect(handler).toHaveBeenCalledOnce();

	button.dispatchEvent(
		new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, repeat: true, bubbles: true })
	);
	expect(handler).toHaveBeenCalledOnce();

	cleanup(detach);
	button.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true }));
	expect(handler).toHaveBeenCalledOnce();
});

test('shortcut supports document scope, editable opt-in, and Mod normalization', () => {
	const handler = vi.fn();
	const container = mount(document.createElement('div'));
	const input = mount(document.createElement('input'));
	const apple = /mac|iphone|ipad|ipod/i.test(navigator.platform);
	const detach = shortcut('Mod+Enter', handler, {
		scope: 'document',
		allowInEditable: true
	})(container);

	input.dispatchEvent(
		new KeyboardEvent('keydown', {
			key: 'Enter',
			metaKey: apple,
			ctrlKey: !apple,
			bubbles: true
		})
	);
	expect(handler).toHaveBeenCalledOnce();

	cleanup(detach);
});

test('shortcut rejects modifier-only and ambiguous definitions', () => {
	expect(() => shortcut('Mod+Shift', vi.fn())).toThrow(/non-modifier key/);
	expect(() => shortcut('Ctrl+K+P', vi.fn())).toThrow(/Invalid keyboard shortcut/);
});
