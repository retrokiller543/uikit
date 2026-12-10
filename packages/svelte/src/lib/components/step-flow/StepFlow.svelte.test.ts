import { expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-svelte';
import { expectContract } from '../../test/contract.js';
import StepFlowTestHost from './StepFlowTestHost.svelte';

const ignore = ['data-testid'];

test('renders a named group with its progress and first panel, without moving focus', async () => {
	const screen = await render(StepFlowTestHost);
	const flow = screen.getByRole('group', { name: 'Setup' });
	const panel = screen.getByRole('region', { name: 'Account' });
	const status = document.querySelector<HTMLElement>('[data-ui-step-flow-status]')!;

	await expect.element(flow).toHaveClass('custom-flow', { exact: true });
	await expect.element(flow).not.toHaveAttribute('aria-busy');
	await expect.element(screen.getByRole('navigation', { name: 'Progress' })).toBeVisible();
	await expect.element(panel).toHaveAttribute('tabindex', '-1');
	await expect.element(screen.getByText('Step 1 of 2')).toBeVisible();
	await expect.element(screen.getByRole('button', { name: 'Back' })).toBeDisabled();
	await expect
		.element(screen.getByRole('button', { name: 'Continue' }))
		.toHaveAttribute('type', 'button');
	expect(document.activeElement).toBe(document.body);
	expect(status).toHaveAttribute('role', 'status');
	expect(status).toHaveAttribute('aria-live', 'polite');
	expect(status.previousElementSibling).toBe(flow.element());
	expect(document.querySelector('[role="tablist"], [role="tab"], [role="tabpanel"]')).toBeNull();
	expectContract(flow.element(), 'step-flow', { ignore });
	expectContract(status, 'step-flow', { part: 'status' });
});

test('links the panel to its heading and description with encoded ids', async () => {
	const screen = await render(StepFlowTestHost);
	const panel = screen.getByRole('region', { name: 'Account' }).element();
	const heading = document.getElementById(panel.getAttribute('aria-labelledby')!);
	const description = document.getElementById(panel.getAttribute('aria-describedby')!);

	expect(panel.id).toContain('account%20details');
	expect(heading?.tagName).toBe('H2');
	expect(heading).toHaveTextContent('Account');
	expect(description).toHaveTextContent('Who you are');
});

test('lists the eligible steps as progress and lets earlier ones go back', async () => {
	const onstepchange = vi.fn();
	const screen = await render(StepFlowTestHost, { onstepchange });
	const items = () => screen.getByRole('navigation').getByRole('listitem').all();

	expect(items()).toHaveLength(2);
	expect(items()[0]!.element()).toHaveAttribute('aria-current', 'step');
	expect(screen.getByRole('navigation').getByRole('button').all()).toHaveLength(0);

	await screen.getByRole('textbox', { name: 'Name' }).fill('Ava');
	await screen.getByRole('button', { name: 'Continue' }).click();
	await expect.element(screen.getByRole('region', { name: 'Review' })).toHaveFocus();
	await expect.element(screen.getByRole('button', { name: 'Finish' })).toBeVisible();
	expect(items()[0]!.element()).toHaveAttribute('data-status', 'complete');
	expect(items()[1]!.element()).toHaveAttribute('aria-current', 'step');

	await screen.getByRole('navigation').getByRole('button', { name: 'Account' }).click();
	await expect.element(screen.getByRole('region', { name: 'Account' })).toHaveFocus();
	await expect.element(screen.getByRole('textbox', { name: 'Name' })).toHaveValue('Ava');
	expect(onstepchange).toHaveBeenLastCalledWith({
		current: 'account details',
		previous: 'review',
		source: 'goTo'
	});
});

test('blocks on native validation, then moves on, focuses the panel and keeps state going back', async () => {
	const screen = await render(StepFlowTestHost, { extra: true });

	await screen.getByRole('button', { name: 'Continue' }).click();
	await expect.element(screen.getByRole('region', { name: 'Account' })).toBeVisible();
	await expect.element(screen.getByRole('textbox', { name: 'Name' })).toHaveFocus();

	await screen.getByRole('textbox', { name: 'Name' }).fill('Ava');
	await screen.getByRole('button', { name: 'Continue' }).click();
	await expect.element(screen.getByRole('region', { name: 'Extra' })).toHaveFocus();
	await expect.element(screen.getByText('Step 2 of 3')).toBeVisible();

	await screen.getByRole('button', { name: 'Back' }).click();
	await expect.element(screen.getByRole('region', { name: 'Account' })).toHaveFocus();
	await expect.element(screen.getByTestId('name')).toHaveTextContent('Ava');
});

test('shows a validation error, describes the panel with it and focuses the focusId target', async () => {
	const screen = await render(StepFlowTestHost, {
		validate: () => ({ message: 'Name taken', focusId: 'account-name' })
	});

	await screen.getByRole('textbox', { name: 'Name' }).fill('Ava');
	await screen.getByRole('button', { name: 'Continue' }).click();

	const panel = screen.getByRole('region', { name: 'Account' }).element();
	const error = screen.getByText('Name taken').element();

	await expect.element(screen.getByRole('textbox', { name: 'Name' })).toHaveFocus();
	expect(panel.getAttribute('aria-describedby')!.split(' ')).toHaveLength(2);
	expect(panel.getAttribute('aria-describedby')).toContain(error.id);
	expectContract(screen.getByTestId('flow').element(), 'step-flow', { ignore });
});

test('focuses the error when focusId names nothing focusable in the active panel', async () => {
	for (const focusId of ['plain', 'outside', 'missing']) {
		const screen = await render(StepFlowTestHost, {
			validate: () => ({ message: `Error for ${focusId}`, focusId })
		});

		await screen.getByRole('textbox', { name: 'Name' }).fill('Ava');
		await screen.getByRole('button', { name: 'Continue' }).click();
		await expect.element(screen.getByText(`Error for ${focusId}`)).toHaveFocus();
		screen.unmount();
	}
});

test('moves focus to the replacing panel only when the focused step disappears', async () => {
	const onstepchange = vi.fn();
	const screen = await render(StepFlowTestHost, { extra: true, onstepchange });

	await screen.getByRole('textbox', { name: 'Name' }).fill('Ava');
	await screen.getByRole('button', { name: 'Continue' }).click();
	await screen.getByRole('textbox', { name: 'Extra input' }).fill('hide');

	await expect.element(screen.getByRole('region', { name: 'Account' })).toHaveFocus();
	expect(onstepchange).toHaveBeenLastCalledWith({
		current: 'account details',
		previous: 'extra',
		source: 'eligibility'
	});
	await expect.element(screen.getByText('Step 1 of 2')).toBeVisible();

	await screen.getByRole('button', { name: 'Toggle all' }).click();
	await expect.element(screen.getByText('No steps are available.')).toBeVisible();
	await expect.element(screen.getByRole('button', { name: 'Toggle all' })).toHaveFocus();
	await screen.getByRole('button', { name: 'Toggle all' }).click();
	await expect.element(screen.getByRole('region', { name: 'Account' })).toBeVisible();
	await expect.element(screen.getByRole('button', { name: 'Toggle all' })).toHaveFocus();
});

test('focuses the empty message when the focused step leaves no eligible step', async () => {
	const screen = await render(StepFlowTestHost);

	screen.getByRole('textbox', { name: 'Name' }).element().focus();
	(screen.getByRole('button', { name: 'Toggle all' }).element() as HTMLButtonElement).click();

	await expect.element(screen.getByText('No steps are available.')).toHaveFocus();
	expect(screen.getByRole('button', { name: 'Continue' }).all()).toHaveLength(0);
	expect(screen.getByRole('navigation').getByRole('listitem').all()).toHaveLength(0);
});

test('restores focus when the browser fires no focusout on removal', async () => {
	const swallow = (event: Event) => event.stopImmediatePropagation();

	document.addEventListener('focusout', swallow, true);
	try {
		const screen = await render(StepFlowTestHost, { extra: true });

		await screen.getByRole('textbox', { name: 'Name' }).fill('Ava');
		await screen.getByRole('button', { name: 'Continue' }).click();
		await screen.getByRole('textbox', { name: 'Extra input' }).fill('hide');

		await expect.element(screen.getByRole('region', { name: 'Account' })).toHaveFocus();
	} finally {
		document.removeEventListener('focusout', swallow, true);
	}
});

test('renders the item and actions snippets with the scope', async () => {
	const screen = await render(StepFlowTestHost, { customItem: true, customActions: true });

	await expect
		.element(screen.getByTestId('item-account details'))
		.toHaveTextContent('Account (account details)');
	expect(screen.getByRole('button', { name: 'Continue' }).all()).toHaveLength(0);

	await screen.getByRole('button', { name: 'Fill and continue' }).click();
	await expect.element(screen.getByText('Review body Same event')).toBeVisible();
	await expect.element(screen.getByTestId('name')).toHaveTextContent('Same event');
	await expect
		.element(screen.getByRole('navigation').getByRole('button'))
		.toHaveTextContent('Account (review)');
});

test('uses its labels', async () => {
	const screen = await render(StepFlowTestHost, {
		labels: {
			back: 'Tillbaka',
			continue: 'Fortsätt',
			progress: 'Förlopp',
			stepCount: (index, count) => `Steg ${index + 1} av ${count}`,
			status: {
				complete: 'Färdig',
				current: 'Pågår',
				upcoming: 'Kommande',
				blocked: 'Blockerad',
				invalid: 'Ogiltig',
				optional: 'Valfri'
			}
		}
	});

	await expect.element(screen.getByRole('navigation', { name: 'Förlopp' })).toBeVisible();
	await expect.element(screen.getByRole('button', { name: 'Tillbaka' })).toBeVisible();
	await expect.element(screen.getByRole('button', { name: 'Fortsätt' })).toBeVisible();
	await expect.element(screen.getByText('Steg 1 av 2')).toBeVisible();
	await expect.element(screen.getByText('Pågår')).toBeVisible();
});

test('never submits the surrounding form, by click or by key', async () => {
	const screen = await render(StepFlowTestHost);

	await screen.getByRole('textbox', { name: 'Name' }).fill('Ava');
	screen.getByRole('button', { name: 'Continue' }).element().focus();
	await userEvent.keyboard('{Enter}');
	await expect.element(screen.getByRole('region', { name: 'Review' })).toHaveFocus();
	screen.getByRole('button', { name: 'Back' }).element().focus();
	await userEvent.keyboard('{Enter}');
	await expect.element(screen.getByRole('textbox', { name: 'Name' })).toBeVisible();
	await expect.element(screen.getByTestId('submissions')).toHaveTextContent('0');
});
