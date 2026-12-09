import { afterEach, expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-svelte';
import { expectContract } from '../../test/contract.js';
import PopoverAutofocusHost from './PopoverAutofocusHost.svelte';
import PopoverTestHost from './PopoverTestHost.svelte';

const ignore = ['data-testid'];

afterEach(() => {
	document.querySelectorAll('[data-ui-floating-layer]').forEach((element) => element.remove());
});

const pressEscape = () => userEvent.keyboard('{Escape}');

test('registers the trigger and renders a named dialog in the floating layer that keeps to its contract', async () => {
	const screen = await render(PopoverTestHost);
	const trigger = screen.getByRole('button', { name: 'Account actions' });

	await expect.element(trigger).toHaveAttribute('aria-haspopup', 'dialog');
	await expect.element(trigger).toHaveAttribute('aria-expanded', 'false');

	await trigger.click();

	const popover = screen.getByRole('dialog', { name: 'Account actions' });
	await expect.element(popover).toBeVisible();
	await expect.element(popover).toHaveAttribute('data-kind', 'popover');
	expect(popover.element().textContent).toContain('Manage this account');
	await expect.element(trigger).toHaveAttribute('aria-expanded', 'true');
	await expect.element(trigger).toHaveAttribute('aria-controls', popover.element().id);
	const panel = popover.element();
	// The dialog is the contract root: it sits right after the trigger and takes the rest attributes.
	expect(panel.hasAttribute('data-ui-popover')).toBe(true);
	expect(panel.previousElementSibling).toBe(trigger.element());
	expect(panel.getAttribute('tabindex')).toBe('-1');
	expect(panel.getAttribute('aria-labelledby')).toBe(trigger.element().id);
	expectContract(panel, 'popover', { ignore, with: ['floating'] });
	expect(panel.getAttribute('class')).toBe('custom-panel');
});

test('moves focus into the panel and returns it to the trigger when the content closes it', async () => {
	const onopenchange = vi.fn();
	const screen = await render(PopoverTestHost, { onopenchange });
	const trigger = screen.getByRole('button', { name: 'Account actions' });

	await trigger.click();
	await expect.element(screen.getByRole('textbox', { name: 'Note' })).toHaveFocus();
	await screen.getByRole('button', { name: 'Close panel' }).click();

	await expect.element(screen.getByRole('dialog')).not.toBeInTheDocument();
	await expect.element(trigger).toHaveAttribute('aria-expanded', 'false');
	await expect.element(trigger).toHaveFocus();
	expect(onopenchange).toHaveBeenLastCalledWith({
		open: false,
		source: 'content',
		trigger: trigger.element()
	});
});

test('Escape closes it, restores focus and reports the source', async () => {
	const onopenchange = vi.fn();
	const screen = await render(PopoverTestHost, { onopenchange });
	const trigger = screen.getByRole('button', { name: 'Account actions' });

	await trigger.click();
	expect(onopenchange).toHaveBeenLastCalledWith(
		expect.objectContaining({ open: true, source: 'trigger' })
	);
	await pressEscape();

	await expect.element(screen.getByRole('dialog')).not.toBeInTheDocument();
	await expect.element(trigger).toHaveFocus();
	expect(onopenchange).toHaveBeenLastCalledWith(
		expect.objectContaining({ open: false, source: 'escape' })
	);
});

test('an outside press closes it and leaves focus alone', async () => {
	const onopenchange = vi.fn();
	const screen = await render(PopoverTestHost, { onopenchange });
	const outside = screen.getByTestId('outside');

	await screen.getByRole('button', { name: 'Account actions' }).click();
	await outside.click();

	await expect.element(screen.getByRole('dialog')).not.toBeInTheDocument();
	expect(onopenchange).toHaveBeenLastCalledWith(
		expect.objectContaining({ open: false, source: 'outside' })
	);
	await expect.element(screen.getByRole('button', { name: 'Account actions' })).not.toHaveFocus();
});

test('tabbing out of the panel leaves it open', async () => {
	const screen = await render(PopoverTestHost);

	await screen.getByRole('button', { name: 'Account actions' }).click();
	screen.getByTestId('outside').element().focus();

	await expect.element(screen.getByRole('dialog')).toBeVisible();
});

test('pressing inside the panel does not dismiss it', async () => {
	const screen = await render(PopoverTestHost);

	await screen.getByRole('button', { name: 'Account actions' }).click();
	await screen.getByText('Manage this account').click();

	await expect.element(screen.getByRole('dialog')).toBeVisible();
});

test('can keep focus on the trigger and opt out of Escape and outside dismissal', async () => {
	const screen = await render(PopoverTestHost, {
		autoFocus: false,
		closeOnEscape: false,
		closeOnOutside: false
	});
	const trigger = screen.getByRole('button', { name: 'Account actions' });

	await trigger.click();
	await expect.element(trigger).toHaveFocus();
	await pressEscape();
	await screen.getByTestId('outside').click();

	await expect.element(screen.getByRole('dialog')).toBeVisible();
});

test('with only Escape off, Escape with focus on the trigger leaves it open', async () => {
	const screen = await render(PopoverTestHost, { autoFocus: false, closeOnEscape: false });
	const trigger = screen.getByRole('button', { name: 'Account actions' });

	await trigger.click();
	await expect.element(trigger).toHaveFocus();
	await pressEscape();

	await expect.element(screen.getByRole('dialog')).toBeVisible();
	await expect.element(trigger).toHaveAttribute('aria-expanded', 'true');
});

test('does not open while disabled, and disabling an open popover hides it', async () => {
	const screen = await render(PopoverTestHost, { disabled: true });
	const trigger = screen.getByRole('button', { name: 'Account actions' });

	await trigger.click();
	await expect.element(trigger).toHaveAttribute('aria-expanded', 'false');
	expect(document.querySelector('[role="dialog"]')).toBeNull();
	await expect.element(screen.getByTestId('state')).toHaveTextContent('false');

	await screen.rerender({ disabled: false });
	await trigger.click();
	await expect.element(screen.getByRole('dialog')).toBeVisible();

	await screen.rerender({ disabled: true });
	await expect.element(screen.getByRole('dialog')).not.toBeInTheDocument();
	await expect.element(trigger).toHaveAttribute('aria-expanded', 'false');
});

test('the bindable open follows the parent in both directions, also when it starts undefined', async () => {
	const screen = await render(PopoverTestHost, { initialOpen: 'undefined' });
	const trigger = screen.getByRole('button', { name: 'Account actions' });

	await expect.element(screen.getByTestId('state')).toHaveTextContent('undefined');
	await expect.element(trigger).toHaveAttribute('aria-expanded', 'false');

	await screen.getByRole('button', { name: 'External open' }).click();
	await expect.element(screen.getByRole('dialog')).toBeVisible();
	await expect.element(trigger).toHaveAttribute('aria-expanded', 'true');

	await trigger.click();
	await expect.element(screen.getByTestId('state')).toHaveTextContent('false');
	await expect.element(screen.getByRole('dialog')).not.toBeInTheDocument();

	await trigger.click();
	await screen.getByRole('button', { name: 'External close' }).click();
	await expect.element(screen.getByRole('dialog')).not.toBeInTheDocument();
});

test('opens already open when bound to true', async () => {
	const screen = await render(PopoverTestHost, { initialOpen: true });

	await expect.element(screen.getByRole('dialog', { name: 'Account actions' })).toBeVisible();
	await expect
		.element(screen.getByRole('button', { name: 'Account actions' }))
		.toHaveAttribute('aria-expanded', 'true');
});

test('is placed on the requested side of the trigger, offset from it, and follows a changed placement', async () => {
	const screen = await render(PopoverTestHost, { initialOpen: true, placement: 'top' });
	const trigger = screen.getByRole('button', { name: 'Account actions' });
	const popover = screen.getByRole('dialog');

	await expect.element(popover).toHaveAttribute('data-placement', 'top');
	let box = popover.element().getBoundingClientRect();
	let anchor = trigger.element().getBoundingClientRect();
	expect(box.bottom).toBeLessThanOrEqual(anchor.top);
	expect(anchor.top - box.bottom).toBeLessThan(16);

	const note = screen.getByRole('textbox', { name: 'Note' });
	await note.fill('draft');
	const before = popover.element();

	await screen.rerender({ placement: 'bottom' });
	await expect.element(screen.getByRole('dialog')).toHaveAttribute('data-placement', 'bottom');
	// The same element, with the content's state intact: placement changes do not remount.
	expect(screen.getByRole('dialog').element()).toBe(before);
	await expect.element(note).toHaveValue('draft');
	box = screen.getByRole('dialog').element().getBoundingClientRect();
	anchor = trigger.element().getBoundingClientRect();
	expect(box.top).toBeGreaterThanOrEqual(anchor.bottom);
});

test('imposes no activation policy: the consumer wires the controls', async () => {
	const screen = await render(PopoverTestHost, { activation: 'hover' });
	const trigger = screen.getByRole('button', { name: 'Account actions' });

	trigger.element().dispatchEvent(new MouseEvent('click', { bubbles: true }));
	expect(document.querySelector('[role="dialog"]')).toBeNull();

	trigger.element().dispatchEvent(new PointerEvent('pointerenter'));
	await expect.element(screen.getByRole('dialog')).toBeVisible();
	trigger.element().dispatchEvent(new PointerEvent('pointerleave'));
	await expect.element(screen.getByRole('dialog')).not.toBeInTheDocument();
});

test('restores the trigger ARIA and id when the popover is removed', async () => {
	const screen = await render(PopoverTestHost);
	const trigger = screen.getByRole('button', { name: 'Account actions' }).element();

	expect(trigger.id).not.toBe('');
	await screen.unmount();
	expect(trigger.hasAttribute('aria-haspopup')).toBe(false);
	expect(trigger.hasAttribute('aria-expanded')).toBe(false);
	expect(trigger.hasAttribute('id')).toBe(false);
	expect(document.querySelector('[data-ui-floating-layer]')).toBeNull();
});

test('inside a modal dialog Escape closes the popover first and leaves the dialog open', async () => {
	const onhostdialogclose = vi.fn();
	const screen = await render(PopoverTestHost, { inDialog: true, onhostdialogclose });
	const host = screen.getByRole('dialog', { name: 'Host dialog' });

	await screen.getByRole('button', { name: 'Account actions' }).click();
	const panel = screen.getByRole('dialog', { name: 'Account actions' });
	await expect.element(panel).toBeVisible();
	expect(host.element().contains(panel.element())).toBe(true);

	await pressEscape();
	await expect.element(panel).not.toBeInTheDocument();
	expect((host.element() as HTMLDialogElement).open).toBe(true);
	await expect.element(screen.getByRole('button', { name: 'Account actions' })).toHaveFocus();
});

test('Tab from the trigger enters the panel', async () => {
	const screen = await render(PopoverTestHost, { autoFocus: false });

	await screen.getByRole('button', { name: 'Account actions' }).click();
	await userEvent.tab();

	expect(screen.getByRole('dialog').element().contains(document.activeElement)).toBe(true);
});

test('focus returns to the trigger when the parent closes or disables an open popover', async () => {
	const screen = await render(PopoverTestHost);
	const trigger = screen.getByRole('button', { name: 'Account actions' });

	await trigger.click();
	await expect.element(screen.getByRole('textbox', { name: 'Note' })).toHaveFocus();
	// A programmatic click leaves focus inside the panel, as a parent's own state change does.
	(screen.getByRole('button', { name: 'External close' }).element() as HTMLElement).click();
	await expect.element(screen.getByRole('dialog')).not.toBeInTheDocument();
	await expect.element(trigger).toHaveFocus();

	await trigger.click();
	await expect.element(screen.getByRole('textbox', { name: 'Note' })).toHaveFocus();
	await screen.rerender({ disabled: true });
	await expect.element(screen.getByRole('dialog')).not.toBeInTheDocument();
	await expect.element(trigger).toHaveFocus();
});

test('a press on the trigger toggles it', async () => {
	const onopenchange = vi.fn();
	const screen = await render(PopoverTestHost, { onopenchange });
	const trigger = screen.getByRole('button', { name: 'Account actions' });

	await trigger.click();
	await expect.element(screen.getByRole('dialog')).toBeVisible();
	await trigger.click();
	await expect.element(screen.getByRole('dialog')).not.toBeInTheDocument();
	expect(onopenchange).toHaveBeenCalledTimes(2);
	expect(onopenchange).toHaveBeenLastCalledWith(
		expect.objectContaining({ open: false, source: 'trigger' })
	);
});

test('a nested popover keeps its parent open, takes focus, and Escape closes only it', async () => {
	const screen = await render(PopoverTestHost, { nested: true });

	await screen.getByRole('button', { name: 'Account actions' }).click();
	await screen.getByRole('button', { name: 'More options' }).click();

	const inner = screen.getByRole('dialog', { name: 'More options' });
	await expect.element(inner).toBeVisible();
	await expect.element(screen.getByRole('button', { name: 'Inner action' })).toHaveFocus();
	await expect.element(screen.getByRole('dialog', { name: 'Account actions' })).toBeVisible();

	await pressEscape();
	await expect.element(inner).not.toBeInTheDocument();
	await expect.element(screen.getByRole('dialog', { name: 'Account actions' })).toBeVisible();
	await expect.element(screen.getByRole('button', { name: 'More options' })).toHaveFocus();

	await pressEscape();
	await expect.element(screen.getByRole('dialog')).not.toBeInTheDocument();
});

test('focuses [autofocus] first, then the first focusable, and the panel when there is none', async () => {
	const screen = await render(PopoverAutofocusHost, { mode: 'marked' });
	await screen.getByRole('button', { name: 'Open' }).click();
	await expect.element(screen.getByRole('button', { name: 'Preferred' })).toHaveFocus();
	await screen.unmount();

	const plain = await render(PopoverAutofocusHost, { mode: 'none' });
	await plain.getByRole('button', { name: 'Open' }).click();
	await expect.element(plain.getByRole('dialog')).toHaveFocus();
});

test('focuses the panel after a click that left focus on body, as in Safari', async () => {
	const screen = await render(PopoverAutofocusHost, { mode: 'marked' });
	const trigger = screen.getByRole('button', { name: 'Open' }).element();

	trigger.blur();
	(trigger as HTMLElement).click();

	await expect.element(screen.getByRole('button', { name: 'Preferred' })).toHaveFocus();
});

test('an aria-label or aria-labelledby from the consumer replaces the trigger name', async () => {
	const screen = await render(PopoverTestHost, { initialOpen: true, labelling: 'label' });

	await expect.element(screen.getByRole('dialog', { name: 'Custom name' })).toBeVisible();
	await screen.unmount();

	const other = await render(PopoverTestHost, { initialOpen: true, labelling: 'labelledby' });
	await expect.element(other.getByRole('dialog', { name: 'Outside name' })).toBeVisible();
});

test('with only Escape off the outside press still closes it and Escape does not', async () => {
	const screen = await render(PopoverTestHost, { closeOnEscape: false });

	await screen.getByRole('button', { name: 'Account actions' }).click();
	await pressEscape();
	await expect.element(screen.getByRole('dialog')).toBeVisible();

	await screen.getByTestId('outside').click();
	await expect.element(screen.getByRole('dialog')).not.toBeInTheDocument();
});

test('with only outside dismissal off Escape closes it and an outside press does not', async () => {
	const screen = await render(PopoverTestHost, { closeOnOutside: false });

	await screen.getByRole('button', { name: 'Account actions' }).click();
	await screen.getByTestId('outside').click();
	await expect.element(screen.getByRole('dialog')).toBeVisible();

	await pressEscape();
	await expect.element(screen.getByRole('dialog')).not.toBeInTheDocument();
});
