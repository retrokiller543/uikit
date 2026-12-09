import { afterEach, expect, test, vi } from 'vitest';
import { createErrorNavigator } from './errorNavigator.js';

const mounted: Element[] = [];

function mount<T extends HTMLElement>(element: T): T {
	document.body.append(element);
	mounted.push(element);

	return element;
}

function cleanup(result: void | (() => void)): void {
	if (typeof result === 'function') result();
}

afterEach(() => {
	for (const element of mounted.splice(0)) element.remove();
	vi.restoreAllMocks();
});

test('attaches, reveals, and focuses the validation summary', () => {
	const navigator = createErrorNavigator({
		scrollBehavior: 'smooth',
		scrollBlock: 'center',
		scrollInline: 'start'
	});
	const summary = mount(document.createElement('section'));
	summary.tabIndex = -1;
	const scroll = vi.spyOn(summary, 'scrollIntoView');
	const detach = navigator.summary(summary);

	expect(navigator.focusSummary()).toBe(true);
	expect(document.activeElement).toBe(summary);
	expect(scroll).toHaveBeenCalledWith({ behavior: 'smooth', block: 'center', inline: 'start' });

	cleanup(detach);
	expect(navigator.focusSummary()).toBe(false);
});

test('reveals and focuses a target control by ID', () => {
	const navigator = createErrorNavigator();
	const input = mount(document.createElement('input'));
	input.id = 'account-name';
	const scroll = vi.spyOn(input, 'scrollIntoView');

	expect(navigator.navigate('account-name')).toBe(true);
	expect(document.activeElement).toBe(input);
	expect(scroll).toHaveBeenCalledWith({ behavior: 'auto', block: 'nearest', inline: 'nearest' });
});

test('focuses the nearest sensible interactive target', () => {
	const navigator = createErrorNavigator();
	const field = mount(document.createElement('div'));
	field.id = 'account-field';
	field.dataset.uiField = '';
	const input = document.createElement('input');
	field.append(input);

	expect(navigator.navigate('account-field')).toBe(true);
	expect(document.activeElement).toBe(input);

	const label = mount(document.createElement('label'));
	label.id = 'account-label';
	label.htmlFor = 'account-control';
	const control = mount(document.createElement('textarea'));
	control.id = 'account-control';

	expect(navigator.navigate('account-label')).toBe(true);
	expect(document.activeElement).toBe(control);
});

test('temporarily makes a non-interactive target programmatically focusable', () => {
	const navigator = createErrorNavigator();
	const target = mount(document.createElement('div'));
	target.id = 'account-section';

	expect(navigator.navigate('account-section')).toBe(true);
	expect(document.activeElement).toBe(target);
	expect(target).toHaveAttribute('tabindex', '-1');

	target.blur();
	expect(target).not.toHaveAttribute('tabindex');
});

test('fails safely for missing or hidden targets', () => {
	const navigator = createErrorNavigator();
	const hiddenTarget = mount(document.createElement('input'));
	hiddenTarget.id = 'hidden-account';
	hiddenTarget.hidden = true;
	const scroll = vi.spyOn(hiddenTarget, 'scrollIntoView');

	expect(navigator.navigate('missing-account')).toBe(false);
	expect(navigator.navigate('hidden-account')).toBe(false);
	expect(scroll).not.toHaveBeenCalled();
});

test('returns false when focus is not acquired', () => {
	const navigator = createErrorNavigator();
	const target = mount(document.createElement('button'));
	target.id = 'unfocusable-account';
	vi.spyOn(target, 'focus').mockImplementation(() => undefined);

	expect(navigator.navigate(target.id)).toBe(false);
	expect(document.activeElement).not.toBe(target);
});

test('does not treat controls disabled by a fieldset as focusable', () => {
	const navigator = createErrorNavigator();
	const fieldset = mount(document.createElement('fieldset'));
	fieldset.disabled = true;
	const input = document.createElement('input');
	input.id = 'disabled-account';
	fieldset.append(input);

	expect(input.matches(':disabled')).toBe(true);
	expect(navigator.navigate(input.id)).toBe(false);
	expect(document.activeElement).not.toBe(input);
});
