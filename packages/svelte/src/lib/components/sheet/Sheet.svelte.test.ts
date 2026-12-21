import { expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-svelte';
import { expectContract } from '../../test/contract.js';
import { mouse, mouseClick, mouseDrag } from '../../test/real-pointer.js';
import SheetTestHost from './SheetTestHost.svelte';
import type { SheetSide } from './types.js';

const ignore = ['data-testid'];
const sides: SheetSide[] = ['start', 'end', 'top', 'bottom'];
const rectOf = (element: Element) => element.getBoundingClientRect();

test('opens as a named modal on the end side that keeps to its contract', async () => {
	const screen = await render(SheetTestHost);
	const trigger = screen.getByRole('button', { name: 'Open menu' });

	await expect.element(trigger).toHaveAttribute('aria-haspopup', 'dialog');
	await trigger.click();

	const sheet = screen.getByRole('dialog', { name: 'Menu' });

	await expect.element(sheet).toBeVisible();
	await expect.element(sheet).toHaveAttribute('data-side', 'end');
	await expect.element(sheet).toHaveAttribute('data-size', 'medium');
	await expect.element(sheet).toHaveClass('custom', { exact: true });
	expect(sheet.element().matches(':modal')).toBe(true);
	expectContract(sheet.element(), 'sheet', { ignore });
});

test.each(sides)('the %s sheet touches its edge and spans the cross axis', async (side) => {
	const screen = await render(SheetTestHost, { side, size: 'small' });

	await screen.getByRole('button', { name: 'Open externally' }).click();

	const sheet = screen.getByRole('dialog').element();
	const rect = rectOf(sheet);
	const { innerWidth, innerHeight } = window;

	await expect.element(screen.getByRole('dialog')).toHaveAttribute('data-side', side);
	expectContract(sheet, 'sheet', { ignore });

	if (side === 'start' || side === 'end') {
		expect(rect.top).toBe(0);
		expect(rect.height).toBe(innerHeight);
		expect(side === 'start' ? rect.left : innerWidth - rect.right).toBe(0);
		expect(rect.width).toBeLessThanOrEqual(innerWidth);
	} else {
		expect(rect.left).toBe(0);
		expect(rect.width).toBe(innerWidth);
		expect(side === 'top' ? rect.top : innerHeight - rect.bottom).toBe(0);
		expect(rect.height).toBeLessThan(innerHeight);
	}
});

test('start and end follow the writing direction', async () => {
	document.documentElement.dir = 'rtl';

	try {
		const screen = await render(SheetTestHost, { side: 'start' });

		await screen.getByRole('button', { name: 'Open externally' }).click();

		const rect = rectOf(screen.getByRole('dialog').element());

		expect(window.innerWidth - rect.right).toBe(0);
	} finally {
		document.documentElement.removeAttribute('dir');
	}
});

test('end follows the writing direction', async () => {
	document.documentElement.dir = 'rtl';

	try {
		const screen = await render(SheetTestHost, { side: 'end' });

		await screen.getByRole('button', { name: 'Open externally' }).click();
		expect(rectOf(screen.getByRole('dialog').element()).left).toBe(0);
	} finally {
		document.documentElement.removeAttribute('dir');
	}
});

test('the real side wins over a consumer data-side', async () => {
	const screen = await render(SheetTestHost, { side: 'start', 'data-side': 'left' });

	await screen.getByRole('button', { name: 'Open externally' }).click();
	await expect.element(screen.getByRole('dialog')).toHaveAttribute('data-side', 'start');
});

test('size is exposed as data-size and can change after mount', async () => {
	const screen = await render(SheetTestHost, { size: 'large' });

	await screen.getByRole('button', { name: 'Open externally' }).click();
	await expect.element(screen.getByRole('dialog')).toHaveAttribute('data-size', 'large');
	await screen.rerender({ size: 'full' });
	await expect.element(screen.getByRole('dialog')).toHaveAttribute('data-size', 'full');
});

test('mounts and opens with the bound value undefined', async () => {
	const screen = await render(SheetTestHost, { unset: true });

	await expect.element(screen.getByTestId('state')).toHaveTextContent('unset');
	await screen.getByRole('button', { name: 'Open menu' }).click();
	await expect.element(screen.getByRole('dialog')).toBeVisible();
});

test('closes from its footer with a return value and restores focus to the trigger', async () => {
	const onclose = vi.fn();
	const screen = await render(SheetTestHost, { onclose });
	const trigger = screen.getByRole('button', { name: 'Open menu' });

	await trigger.click();
	await screen.getByRole('button', { name: 'Done' }).click();

	await expect.element(screen.getByTestId('state')).toHaveTextContent('closed');
	await expect.element(trigger).toHaveFocus();
	expect(onclose).toHaveBeenCalledWith(expect.objectContaining({ returnValue: 'done' }));
});

test('Escape closes, and is ignored when closeOnEscape is off', async () => {
	const first = await render(SheetTestHost);

	await first.getByRole('button', { name: 'Open menu' }).click();
	await userEvent.keyboard('{Escape}');
	await expect.element(first.getByTestId('state')).toHaveTextContent('closed');
	await first.unmount();

	const second = await render(SheetTestHost, { closeOnEscape: false });

	await second.getByRole('button', { name: 'Open menu' }).click();
	await userEvent.keyboard('{Escape}');
	await expect.element(second.getByRole('dialog')).toBeVisible();
});

test('a backdrop click closes by default and not when closeOnOutside is off', async () => {
	const on = await render(SheetTestHost, { side: 'bottom' });

	await on.getByRole('button', { name: 'Open menu' }).click();
	on.getByRole('dialog')
		.element()
		.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: 0, clientY: 0 }));
	await expect.element(on.getByTestId('state')).toHaveTextContent('closed');
	await on.unmount();

	const off = await render(SheetTestHost, { closeOnOutside: false, side: 'bottom' });

	await off.getByRole('button', { name: 'Open menu' }).click();
	off
		.getByRole('dialog')
		.element()
		.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: 0, clientY: 0 }));
	await expect.element(off.getByRole('dialog')).toBeVisible();
});

test('a real click on the backdrop closes, and not one that began or ended on the sheet', async () => {
	const screen = await render(SheetTestHost, { side: 'bottom' });

	await screen.getByRole('button', { name: 'Open menu' }).click();
	const sheet = screen.getByRole('dialog').element() as HTMLDialogElement;
	const backdrop = { x: 5, y: 5 };
	const { left, top } = sheet.getBoundingClientRect();
	const inside = { x: left + 5, y: top + 5 };
	expect(top).toBeGreaterThan(10);

	for (const [from, to] of [
		[backdrop, inside],
		[inside, backdrop]
	]) {
		await mouseDrag(from, to);
		await mouse('Released', to);
		expect(sheet.open).toBe(true);
	}

	await mouseClick(backdrop);
	await expect.element(screen.getByTestId('state')).toHaveTextContent('closed');
});

test('side changes while the sheet is open', async () => {
	const screen = await render(SheetTestHost, { side: 'start' });

	await screen.getByRole('button', { name: 'Open externally' }).click();
	await screen.rerender({ side: 'bottom' });
	await expect.element(screen.getByRole('dialog')).toHaveAttribute('data-side', 'bottom');
	expect(rectOf(screen.getByRole('dialog').element()).width).toBe(window.innerWidth);
});
