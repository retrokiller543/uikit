import { createRawSnippet } from 'svelte';
import { afterEach, beforeEach, expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-svelte';
import { expectContract } from '../../test/contract.js';
import TooltipTestHost from './TooltipTestHost.svelte';

// These tests drive hover with synthetic events, but the browser's real cursor is still somewhere
// on the page, left there by earlier tests. If it rests where the trigger renders, Chrome fires a
// genuine mouseenter and the tooltip (correctly) stays open. Park the cursor far away first.
beforeEach(async () => {
	const parking = document.createElement('div');
	parking.dataset.testPointerParking = '';
	parking.style.cssText = 'position:fixed;right:0;bottom:0;width:4px;height:4px';
	document.body.append(parking);
	await userEvent.hover(parking);
});

afterEach(() => {
	document.querySelector('[data-test-pointer-parking]')?.remove();
	document.querySelectorAll('[data-ui-floating-layer]').forEach((element) => element.remove());
});

function enter(element: Element): void {
	element.dispatchEvent(new MouseEvent('mouseenter'));
}

function leave(element: Element): void {
	element.dispatchEvent(new MouseEvent('mouseleave'));
}

function pointerEnter(element: Element): void {
	element.dispatchEvent(new PointerEvent('pointerenter'));
}

function pointerLeave(element: Element): void {
	element.dispatchEvent(new PointerEvent('pointerleave'));
}

test('opens on focus and connects the trigger with aria-describedby', async () => {
	const screen = await render(TooltipTestHost, { content: 'Helpful context' });
	const trigger = screen.getByRole('button', { name: 'Tooltip trigger' }).element();

	trigger.focus();

	const tooltip = screen.getByRole('tooltip');
	await expect.element(tooltip).toHaveTextContent('Helpful context');
	await expect.element(tooltip).toHaveAttribute('data-ready');
	expect(trigger.getAttribute('aria-describedby')).toBe(tooltip.element().id);
	expect(tooltip.element().parentElement).toBe(document.body);
	expectContract(tooltip.element(), 'floating', { part: 'layer' });
});

test('preserves an existing description and restores it after closing', async () => {
	const screen = await render(TooltipTestHost, {
		content: 'Additional context',
		describedBy: 'existing-description'
	});
	const trigger = screen.getByRole('button', { name: 'Tooltip trigger' }).element();

	trigger.focus();
	const tooltip = screen.getByRole('tooltip');
	await expect.element(tooltip).toBeVisible();
	expect(trigger.getAttribute('aria-describedby')).toBe(
		`existing-description ${tooltip.element().id}`
	);

	leave(trigger);
	trigger.blur();
	await expect.element(tooltip).not.toBeInTheDocument();
	expect(trigger.getAttribute('aria-describedby')).toBe('existing-description');
});

test('keeps hover content open while the pointer crosses into the tooltip', async () => {
	const screen = await render(TooltipTestHost, {
		content: 'Persistent hover content',
		closeDelay: 20
	});
	const trigger = screen.getByRole('button', { name: 'Tooltip trigger' }).element();

	enter(trigger);
	const tooltip = screen.getByRole('tooltip');
	await expect.element(tooltip).toBeVisible();

	pointerEnter(tooltip.element());
	leave(trigger);
	await new Promise((resolve) => setTimeout(resolve, 40));
	await expect.element(tooltip).toBeVisible();

	pointerLeave(tooltip.element());
	await expect.element(tooltip).not.toBeInTheDocument();
});

test('dismisses with Escape without moving focus', async () => {
	const screen = await render(TooltipTestHost, { content: 'Dismissible context' });
	const trigger = screen.getByRole('button', { name: 'Tooltip trigger' }).element();

	trigger.focus();
	const tooltip = screen.getByRole('tooltip');
	await expect.element(tooltip).toBeVisible();

	document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));

	await expect.element(tooltip).not.toBeInTheDocument();
	expect(document.activeElement).toBe(trigger);
});

test('renders rich snippet content in the shared floating layer', async () => {
	const richContent = createRawSnippet(() => ({
		render: () => '<div><strong>Available balance</strong><span>$12,480.32</span></div>'
	}));
	const screen = await render(TooltipTestHost, { content: richContent });
	const trigger = screen.getByRole('button', { name: 'Tooltip trigger' }).element();

	enter(trigger);

	const tooltip = screen.getByRole('tooltip');
	await expect.element(tooltip).toHaveTextContent('Available balance$12,480.32');
	await expect.element(tooltip).toHaveAttribute('data-kind', 'tooltip');
});

test('does not attach behavior when disabled', async () => {
	const screen = await render(TooltipTestHost, { content: 'Hidden context', disabled: true });
	const trigger = screen.getByRole('button', { name: 'Tooltip trigger' }).element();

	trigger.focus();
	enter(trigger);
	await new Promise((resolve) => setTimeout(resolve, 20));

	expect(document.querySelector('[role="tooltip"]')).toBeNull();
	expect(trigger.hasAttribute('aria-describedby')).toBe(false);
});

test('closes normally after Escape dismissed it while the pointer was over it', async () => {
	const screen = await render(TooltipTestHost, { content: 'Escaped context' });
	const trigger = screen.getByRole('button', { name: 'Tooltip trigger' }).element();

	enter(trigger);
	const tooltip = screen.getByRole('tooltip');
	await expect.element(tooltip).toBeVisible();

	// The layer unmounts, so it never sees a pointerleave.
	pointerEnter(tooltip.element());
	document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
	await expect.element(tooltip).not.toBeInTheDocument();

	leave(trigger);
	enter(trigger);
	await expect.element(screen.getByRole('tooltip')).toBeVisible();

	leave(trigger);
	await expect.element(screen.getByRole('tooltip')).not.toBeInTheDocument();
});

test('still opens from focus when the pointer passes over the trigger during the delay', async () => {
	const screen = await render(TooltipTestHost, { content: 'Focused context', openDelay: 40 });
	const trigger = screen.getByRole('button', { name: 'Tooltip trigger' }).element();

	trigger.focus();
	enter(trigger);
	leave(trigger);

	await expect.element(screen.getByRole('tooltip')).toBeVisible();
});

test('shows on hover as a manual popover and hides on Escape', async () => {
	const screen = await render(TooltipTestHost, { content: 'Hover context' });
	const trigger = screen.getByRole('button', { name: 'Tooltip trigger' });

	await userEvent.hover(trigger);

	const tooltip = screen.getByRole('tooltip');
	await expect.element(tooltip).toBeVisible();
	expect(tooltip.element().getAttribute('popover')).toBe('manual');
	expect(tooltip.element().matches(':popover-open')).toBe(true);
	expect(tooltip.element()).toHaveAttribute('data-kind', 'tooltip');

	await userEvent.keyboard('{Escape}');

	await expect.element(tooltip).not.toBeInTheDocument();
});

test('can be hovered inside a modal dialog, where it is appended so it is not inert', async () => {
	const screen = await render(TooltipTestHost, { content: 'Dialog context', container: 'dialog' });
	const trigger = screen.getByRole('button', { name: 'Tooltip trigger' });

	// The dialog focused its trigger on opening; hover alone must keep the tooltip open below.
	(trigger.element() as HTMLElement).blur();
	await userEvent.hover(trigger);
	const tooltip = screen.getByRole('tooltip');
	await expect.element(tooltip).toBeVisible();
	expect(tooltip.element().parentElement).toBe(document.querySelector('dialog'));

	await userEvent.hover(tooltip);
	await new Promise((resolve) => setTimeout(resolve, 40));

	await expect.element(tooltip).toBeVisible();
});

test('leaves an enclosing auto popover open when the tooltip is pressed', async () => {
	const screen = await render(TooltipTestHost, {
		content: 'Popover context',
		container: 'popover'
	});
	const popover = screen.getByRole('dialog', { name: 'Host popover' }).element();

	await userEvent.hover(screen.getByRole('button', { name: 'Tooltip trigger' }));
	const tooltip = screen.getByRole('tooltip');
	await expect.element(tooltip).toBeVisible();
	expect(tooltip.element().parentElement).toBe(popover);

	await userEvent.click(tooltip);

	expect(popover.matches(':popover-open')).toBe(true);
	await expect.element(tooltip).toBeVisible();
});

test('closes only itself on Escape inside an auto popover, and then leaves Escape alone', async () => {
	const screen = await render(TooltipTestHost, {
		content: 'Popover context',
		container: 'popover'
	});
	const popover = screen.getByRole('dialog', { name: 'Host popover' }).element();

	(screen.getByRole('button', { name: 'Tooltip trigger' }).element() as HTMLElement).focus();
	const tooltip = screen.getByRole('tooltip');
	await expect.element(tooltip).toBeVisible();

	await userEvent.keyboard('{Escape}');

	await expect.element(tooltip).not.toBeInTheDocument();
	expect(popover.matches(':popover-open')).toBe(true);

	await userEvent.keyboard('{Escape}');

	expect(popover.matches(':popover-open')).toBe(false);
});
