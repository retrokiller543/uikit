import { expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-svelte';
import FloatingTestHost from './FloatingTestHost.svelte';

const isOpen = (element: Element) => element.matches(':popover-open');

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
	await userEvent.click(screen.getByRole('button', { name: 'Outside' }));

	await expect.element(trigger).toHaveAttribute('aria-expanded', 'false');
	expect(ondismiss).toHaveBeenCalledExactlyOnceWith('parent', 'outside');
	expect(isOpen(screen.getByTestId('parent').element())).toBe(false);
	await expect.element(screen.getByRole('button', { name: 'Outside' })).toHaveFocus();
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
		const screen = await render(FloatingTestHost, { open: true, conditional });
		const inside = screen.getByRole('button', { name: 'Inside parent' });

		await expect.poll(() => isOpen(screen.getByTestId('parent').element())).toBe(true);
		(inside.element() as HTMLElement).focus();

		await screen.rerender({ open: false, conditional });

		await expect.element(screen.getByRole('button', { name: 'Parent trigger' })).toHaveFocus();
	}
);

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
