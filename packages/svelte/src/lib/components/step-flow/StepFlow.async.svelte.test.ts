import { expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import StepFlowTestHost from './StepFlowTestHost.svelte';
import type { StepFlowValidation } from './types.js';

function deferred<T>() {
	let resolve!: (value: T) => void;
	let reject!: (reason?: unknown) => void;
	const promise = new Promise<T>((done, fail) => {
		resolve = done;
		reject = fail;
	});

	return { promise, resolve, reject };
}

async function toReview(screen: Awaited<ReturnType<typeof render>>): Promise<void> {
	await screen.getByRole('textbox', { name: 'Name' }).fill('Ava');
	await screen.getByRole('button', { name: 'Continue' }).click();
	await expect.element(screen.getByRole('region', { name: 'Review' })).toBeVisible();
}

test('is busy while validating, then shows a rejected validation and lets the user retry', async () => {
	const validation = deferred<StepFlowValidation>();
	const retry = deferred<StepFlowValidation>();
	let calls = 0;
	const screen = await render(StepFlowTestHost, {
		validate: () => (++calls === 1 ? validation.promise : retry.promise)
	});
	const next = screen.getByRole('button', { name: 'Continue' });

	await screen.getByRole('textbox', { name: 'Name' }).fill('Ava');
	await next.click();
	await expect.element(screen.getByRole('status')).toHaveTextContent('Working…');
	await expect.element(screen.getByTestId('flow')).toHaveAttribute('aria-busy', 'true');
	await expect.element(screen.getByTestId('flow')).toHaveAttribute('data-pending');
	await expect.element(next).toHaveAttribute('aria-busy', 'true');
	await expect.element(next).toHaveAttribute('data-loading');
	await expect.element(screen.getByRole('button', { name: 'Back' })).toBeDisabled();
	(next.element() as HTMLButtonElement).click();
	expect(calls).toBe(1);

	validation.reject(new Error('offline'));
	await expect.element(screen.getByText('Unable to validate this step.')).toHaveFocus();
	await expect.element(screen.getByRole('status')).toHaveTextContent('');

	await next.click();
	retry.resolve(true);
	await expect.element(screen.getByRole('region', { name: 'Review' })).toHaveFocus();
});

test('drops a validation made stale by a nested state change and advances on retry', async () => {
	const validation = deferred<StepFlowValidation>();
	let calls = 0;
	const screen = await render(StepFlowTestHost, {
		validate: () => (++calls === 1 ? validation.promise : true)
	});
	const mutate = screen.getByRole('button', { name: 'Mutate nested state' });

	await screen.getByRole('textbox', { name: 'Name' }).fill('Ava');
	await screen.getByRole('button', { name: 'Continue' }).click();
	await mutate.click();
	validation.resolve(true);
	await expect.element(screen.getByTestId('flow')).not.toHaveAttribute('aria-busy');
	await expect.element(screen.getByRole('region', { name: 'Account' })).toBeVisible();
	await expect.element(mutate).toHaveFocus();

	await screen.getByRole('button', { name: 'Continue' }).click();
	await expect.element(screen.getByRole('region', { name: 'Review' })).toHaveFocus();
	expect(calls).toBe(2);
});

test('completes, announces it and finishes only once', async () => {
	const oncomplete = vi.fn();
	const screen = await render(StepFlowTestHost, { oncomplete });

	await toReview(screen);
	await screen.getByRole('button', { name: 'Finish' }).click();
	await expect.element(screen.getByRole('status')).toHaveTextContent('Completed');
	await expect.element(screen.getByTestId('flow')).toHaveAttribute('data-completed');
	await expect.element(screen.getByRole('button', { name: 'Finish' })).toBeDisabled();
	expect(oncomplete).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ name: 'Ava' }));
});

test('drops a completion made stale by a nested state change and completes on retry', async () => {
	const first = deferred<void>();
	const oncomplete = vi.fn().mockReturnValueOnce(first.promise).mockResolvedValueOnce(undefined);
	const screen = await render(StepFlowTestHost, { oncomplete });
	const finish = () => screen.getByRole('button', { name: 'Finish' });

	await toReview(screen);
	await finish().click();
	await expect.element(finish()).toHaveAttribute('aria-busy', 'true');
	await screen.getByRole('button', { name: 'Mutate nested state' }).click();
	await expect.element(finish()).toHaveAttribute('aria-busy', 'true');
	first.resolve();
	await expect.element(finish()).not.toHaveAttribute('aria-busy');
	await expect.element(screen.getByRole('status')).not.toHaveTextContent('Completed');

	await finish().click();
	await expect.element(screen.getByRole('status')).toHaveTextContent('Completed');
	expect(oncomplete).toHaveBeenCalledTimes(2);
});

test('shows a rejected completion and lets the user retry', async () => {
	const oncomplete = vi
		.fn()
		.mockRejectedValueOnce(new Error('offline'))
		.mockResolvedValueOnce(undefined);
	const screen = await render(StepFlowTestHost, {
		oncomplete,
		labels: { completionError: 'Could not save' }
	});

	await toReview(screen);
	await screen.getByRole('button', { name: 'Finish' }).click();
	await expect.element(screen.getByText('Could not save')).toHaveFocus();
	await screen.getByRole('button', { name: 'Finish' }).click();
	await expect.element(screen.getByRole('status')).toHaveTextContent('Completed');
	await expect.element(screen.getByText('Could not save')).not.toBeInTheDocument();
});

test('ignores a validation still running when the flow unmounts', async () => {
	const validation = deferred<StepFlowValidation>();
	const onstepchange = vi.fn();
	const screen = await render(StepFlowTestHost, {
		validate: () => validation.promise,
		onstepchange
	});

	await screen.getByRole('textbox', { name: 'Name' }).fill('Ava');
	await screen.getByRole('button', { name: 'Continue' }).click();
	await screen.getByRole('button', { name: 'Unmount' }).click();
	validation.resolve(true);
	await expect.element(screen.getByTestId('flow')).not.toBeInTheDocument();
	await new Promise((resolve) => setTimeout(resolve, 20));
	expect(onstepchange).not.toHaveBeenCalled();
	expect(document.querySelector('[data-ui-step-flow-status]')).toBeNull();
});
