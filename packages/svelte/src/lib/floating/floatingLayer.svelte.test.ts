import { expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-svelte';
import { expectContract } from '../test/contract.js';
import FloatingTestHost from './FloatingTestHost.svelte';

const isOpen = (element: Element) => element.matches(':popover-open');
const nextTask = (ms = 0) => new Promise((resolve) => setTimeout(resolve, ms));
const pointer = (target: Element, type: string) =>
	target.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerType: 'touch' }));

test('keeps a parent layer open while a nested layer opens and takes focus', async () => {
	const ondismiss = vi.fn();
	const screen = await render(FloatingTestHost, { ondismiss });
	const parent = screen.getByTestId('parent').element();
	const child = screen.getByTestId('child').element();

	await userEvent.click(screen.getByRole('button', { name: 'Parent trigger' }));
	await expect.poll(() => isOpen(parent)).toBe(true);

	await userEvent.click(screen.getByRole('button', { name: 'Child trigger' }));
	await expect.poll(() => isOpen(child)).toBe(true);

	await expect.element(screen.getByRole('menuitem', { name: 'Child item' })).toHaveFocus();
	expect(isOpen(parent)).toBe(true);
	expect(parent.getAttribute('popover')).toBe('auto');
	expect(ondismiss).not.toHaveBeenCalled();
	expectContract(parent, 'floating', { part: 'layer', ignore: ['data-testid'] });
});

test('closes only the child on a press inside the parent, reported as outside', async () => {
	const ondismiss = vi.fn();
	const screen = await render(FloatingTestHost, { ondismiss });

	await userEvent.click(screen.getByRole('button', { name: 'Parent trigger' }));
	await userEvent.click(screen.getByRole('button', { name: 'Child trigger' }));
	await expect.poll(() => isOpen(screen.getByTestId('child').element())).toBe(true);

	await userEvent.click(screen.getByRole('button', { name: 'Inside parent' }));

	await expect
		.element(screen.getByRole('button', { name: 'Child trigger' }))
		.toHaveAttribute('aria-expanded', 'false');
	expect(ondismiss).toHaveBeenCalledExactlyOnceWith('child', 'outside');
	expect(isOpen(screen.getByTestId('parent').element())).toBe(true);
});

test('closes only the topmost layer on Escape and returns focus to its anchor', async () => {
	const ondismiss = vi.fn();
	const screen = await render(FloatingTestHost, { ondismiss });
	const parentTrigger = screen.getByRole('button', { name: 'Parent trigger' });
	const childTrigger = screen.getByRole('button', { name: 'Child trigger' });

	await userEvent.click(parentTrigger);
	await userEvent.click(childTrigger);
	await expect.element(screen.getByRole('menuitem')).toHaveFocus();

	await userEvent.keyboard('{Escape}');

	await expect.element(childTrigger).toHaveAttribute('aria-expanded', 'false');
	expect(ondismiss).toHaveBeenCalledExactlyOnceWith('child', 'escape');
	expect(isOpen(screen.getByTestId('child').element())).toBe(false);
	expect(isOpen(screen.getByTestId('parent').element())).toBe(true);
	await expect.element(childTrigger).toHaveFocus();

	await userEvent.keyboard('{Escape}');

	await expect.element(parentTrigger).toHaveAttribute('aria-expanded', 'false');
	expect(ondismiss).toHaveBeenLastCalledWith('parent', 'escape');
	await expect.element(parentTrigger).toHaveFocus();
});

test('works inside a modal dialog, where Escape closes the layer and not the dialog', async () => {
	const ondismiss = vi.fn();
	const screen = await render(FloatingTestHost, { inDialog: true, ondismiss });
	const dialog = document.querySelector('dialog')!;

	await userEvent.click(screen.getByRole('button', { name: 'Open dialog' }));
	await userEvent.click(screen.getByRole('button', { name: 'Parent trigger' }));
	await userEvent.click(screen.getByRole('button', { name: 'Inside parent' }));
	await expect.element(screen.getByRole('button', { name: 'Inside parent' })).toHaveFocus();

	await userEvent.keyboard('{Escape}');

	await expect
		.element(screen.getByRole('button', { name: 'Parent trigger' }))
		.toHaveAttribute('aria-expanded', 'false');
	expect(ondismiss).toHaveBeenCalledExactlyOnceWith('parent', 'escape');
	expect(dialog.open).toBe(true);
	await expect.element(screen.getByRole('button', { name: 'Parent trigger' })).toHaveFocus();
});

test('syncs the closed state after light dismiss and leaves focus where the press put it', async () => {
	const ondismiss = vi.fn();
	const screen = await render(FloatingTestHost, { ondismiss });
	const trigger = screen.getByRole('button', { name: 'Parent trigger' });

	await userEvent.click(trigger);
	await userEvent.click(screen.getByRole('button', { name: 'Inside parent' }));
	// Pressing text moves focus to the body, where a close would otherwise return it to the anchor.
	await userEvent.click(screen.getByText('Outside text'));

	await expect.element(trigger).toHaveAttribute('aria-expanded', 'false');
	expect(ondismiss).toHaveBeenCalledExactlyOnceWith('parent', 'outside');
	expect(isOpen(screen.getByTestId('parent').element())).toBe(false);
	await expect.element(trigger).not.toHaveFocus();
	expect(document.activeElement).toBe(document.body);
});

test('waits for the late click of a touch press on the anchor instead of reopening', async () => {
	const ondismiss = vi.fn();
	const screen = await render(FloatingTestHost, { ondismiss });
	const trigger = screen.getByRole('button', { name: 'Parent trigger' });
	const parent = screen.getByTestId('parent').element() as HTMLElement;

	await userEvent.click(trigger);
	await expect.poll(() => isOpen(parent)).toBe(true);

	// Touch: press and release, then light dismiss (synthetic events don't trigger the browser's,
	// so hidePopover stands in), and the click only in a later task.
	pointer(trigger.element(), 'pointerdown');
	pointer(trigger.element(), 'pointerup');
	parent.hidePopover();
	await nextTask(20);
	(trigger.element() as HTMLElement).click();
	await nextTask(20);

	await expect.element(trigger).toHaveAttribute('aria-expanded', 'false');
	expect(isOpen(parent)).toBe(false);
	expect(ondismiss).not.toHaveBeenCalled();
});

test('reports a press on the anchor that never becomes a click once it gives up waiting', async () => {
	const ondismiss = vi.fn();
	const screen = await render(FloatingTestHost, { ondismiss });
	const trigger = screen.getByRole('button', { name: 'Parent trigger' });
	const parent = screen.getByTestId('parent').element() as HTMLElement;

	await userEvent.click(trigger);
	await expect.poll(() => isOpen(parent)).toBe(true);

	pointer(trigger.element(), 'pointerdown');
	pointer(trigger.element(), 'pointerup');
	parent.hidePopover();
	await nextTask(20);
	expect(ondismiss).not.toHaveBeenCalled();

	await expect.poll(() => ondismiss.mock.calls, { timeout: 1000 }).toEqual([['parent', 'outside']]);
	await expect.element(trigger).toHaveAttribute('aria-expanded', 'false');
});

test('forgets a cancelled press', async () => {
	const ondismiss = vi.fn();
	const screen = await render(FloatingTestHost, { ondismiss });
	const trigger = screen.getByRole('button', { name: 'Parent trigger' });
	const parent = screen.getByTestId('parent').element() as HTMLElement;

	await userEvent.click(trigger);
	await userEvent.click(screen.getByRole('button', { name: 'Inside parent' }));

	// A cancelled outside press (a scroll, say) must not stop Escape from returning focus.
	pointer(screen.getByText('Outside text').element(), 'pointerdown');
	pointer(screen.getByText('Outside text').element(), 'pointercancel');
	await userEvent.keyboard('{Escape}');

	await expect.element(trigger).toHaveFocus();
	expect(ondismiss).toHaveBeenLastCalledWith('parent', 'escape');

	// A cancelled press on the anchor must not hold back the next dismissal.
	await userEvent.click(trigger);
	await expect.poll(() => isOpen(parent)).toBe(true);
	pointer(trigger.element(), 'pointerdown');
	pointer(trigger.element(), 'pointercancel');
	parent.hidePopover();

	expect(ondismiss).toHaveBeenLastCalledWith('parent', 'outside');
});

test('lets a press on the anchor close the layer through its click handler', async () => {
	const ondismiss = vi.fn();
	const screen = await render(FloatingTestHost, { ondismiss });
	const trigger = screen.getByRole('button', { name: 'Parent trigger' });

	await userEvent.click(trigger);
	await expect.element(trigger).toHaveAttribute('aria-expanded', 'true');
	await userEvent.click(trigger);
	await new Promise((resolve) => setTimeout(resolve, 20));

	await expect.element(trigger).toHaveAttribute('aria-expanded', 'false');
	expect(isOpen(screen.getByTestId('parent').element())).toBe(false);
	expect(ondismiss).not.toHaveBeenCalled();
});

test.each([false, true])(
	'returns focus to the anchor when the owner closes the layer (conditional: %s)',
	async (conditional) => {
		const ondismiss = vi.fn();
		const screen = await render(FloatingTestHost, { open: true, conditional, ondismiss });
		const inside = screen.getByRole('button', { name: 'Inside parent' });

		await expect.poll(() => isOpen(screen.getByTestId('parent').element())).toBe(true);
		(inside.element() as HTMLElement).focus();

		await screen.rerender({ open: false, conditional, ondismiss });

		await expect.element(screen.getByRole('button', { name: 'Parent trigger' })).toHaveFocus();
		await nextTask(20);
		expect(ondismiss).not.toHaveBeenCalled();
	}
);

test('stays open and switches its popover mode when mode changes while open', async () => {
	const ondismiss = vi.fn();
	const screen = await render(FloatingTestHost, { open: true, mode: 'auto', ondismiss });
	const parent = screen.getByTestId('parent').element() as HTMLElement;

	await expect.poll(() => parent.hasAttribute('data-ready')).toBe(true);

	await screen.rerender({ open: true, mode: 'manual', ondismiss });

	await expect.poll(() => parent.getAttribute('popover')).toBe('manual');
	await expect.poll(() => isOpen(parent)).toBe(true);
	expect(parent.hasAttribute('data-ready')).toBe(true);

	await userEvent.click(screen.getByRole('button', { name: 'Outside' }));
	expect(isOpen(parent)).toBe(true);

	await screen.rerender({ open: true, mode: 'auto', ondismiss });
	await expect.poll(() => parent.getAttribute('popover')).toBe('auto');
	await userEvent.click(screen.getByRole('button', { name: 'Outside' }));

	await expect.poll(() => isOpen(parent)).toBe(false);
	expect(ondismiss).toHaveBeenCalledExactlyOnceWith('parent', 'outside');
});

test('repositions in place when a placement option changes', async () => {
	const screen = await render(FloatingTestHost, { open: true, placement: 'bottom' });
	const parent = screen.getByTestId('parent').element() as HTMLElement;
	const toggles = vi.fn();

	parent.addEventListener('beforetoggle', toggles);
	await expect.poll(() => parent.dataset.placement).toBe('bottom');
	const bottom = parent.getBoundingClientRect().top;

	await screen.rerender({ open: true, placement: 'top' });

	await expect.poll(() => parent.dataset.placement).toBe('top');
	expect(parent.getBoundingClientRect().top).toBeLessThan(bottom);
	expect(screen.getByTestId('parent').element()).toBe(parent);
	expect(isOpen(parent)).toBe(true);
	expect(toggles).not.toHaveBeenCalled();
});

test('a manual layer ignores outside presses and Escape', async () => {
	const ondismiss = vi.fn();
	const screen = await render(FloatingTestHost, { mode: 'manual', ondismiss });

	await userEvent.click(screen.getByRole('button', { name: 'Parent trigger' }));
	await userEvent.click(screen.getByRole('button', { name: 'Outside' }));
	await userEvent.keyboard('{Escape}');

	expect(screen.getByTestId('parent').element().getAttribute('popover')).toBe('manual');
	expect(isOpen(screen.getByTestId('parent').element())).toBe(true);
	expect(ondismiss).not.toHaveBeenCalled();
});

test('overrides only the browser popover placement in its structural CSS', async () => {
	const screen = await render(FloatingTestHost, { open: true });
	const parent = screen.getByTestId('parent').element() as HTMLElement;

	await expect.poll(() => parent.hasAttribute('data-ready')).toBe(true);
	const style = getComputedStyle(parent);

	expect(style.position).toBe('fixed');
	expect(style.marginTop).toBe('0px');
	expect(style.overflow).toBe('visible');
	expect(style.borderTopStyle).toBe('solid');
});
