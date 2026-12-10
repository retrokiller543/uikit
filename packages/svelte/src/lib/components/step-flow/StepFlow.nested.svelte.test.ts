import { expect, test } from 'vitest';
import { render } from 'vitest-browser-svelte';
import StepFlowNestedTestHost from './StepFlowNestedTestHost.svelte';

test('native validation skips the controls of a nested flow but not its own', async () => {
	const screen = await render(StepFlowNestedTestHost);
	const outer = screen.getByRole('group', { name: 'Outer flow' });
	const continueOuter = outer.getByRole('button', { name: 'Continue' });

	await continueOuter.click();
	await expect.element(screen.getByRole('textbox', { name: 'Outer required' })).toHaveFocus();
	await screen.getByRole('textbox', { name: 'Outer required' }).fill('filled');
	await continueOuter.click();
	await expect.element(screen.getByText('Review content')).toBeVisible();
});

test('two flows get their own ids and focus their own error', async () => {
	const screen = await render(StepFlowNestedTestHost, { multiple: true });
	const [first, second] = screen.getByRole('group').all();
	const firstPanel = first!.element().querySelector('[data-ui-step-flow-panel]')!;
	const secondPanel = second!.element().querySelector('[data-ui-step-flow-panel]')!;

	expect(firstPanel.id).not.toBe(secondPanel.id);
	expect(firstPanel.getAttribute('aria-labelledby')).not.toBe(
		secondPanel.getAttribute('aria-labelledby')
	);

	await second!.getByRole('button', { name: 'Continue' }).click();

	const error = second!.getByText('Second flow error');

	await expect.element(error).toHaveFocus();
	expect(first!.element().querySelector('[data-ui-step-flow-error]')).toBeNull();
});
