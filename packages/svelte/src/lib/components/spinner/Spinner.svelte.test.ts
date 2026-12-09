import { expect, test } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { expectContract } from '../../test/contract.js';
import SpinnerTestHost from './SpinnerTestHost.svelte';

const ignore = ['data-process'];

test('is decorative by default and becomes one stable labelled status', async () => {
	const screen = await render(SpinnerTestHost);
	const spinner = document.querySelector<HTMLElement>('[data-ui-spinner]')!;

	expect(spinner).toBeInstanceOf(HTMLSpanElement);
	expect(spinner).toHaveAttribute('aria-hidden', 'true');
	expect(spinner).not.toHaveAttribute('role');
	expect(spinner).toHaveAttribute('data-state', 'decorative');
	expect(spinner).toHaveAttribute('data-process', 'import');
	expect(spinner).toHaveClass('custom-spinner', { exact: true });
	expect(spinner.querySelector('[data-ui-spinner-indicator]')).toHaveAttribute(
		'aria-hidden',
		'true'
	);
	expect(spinner.querySelector('[data-ui-spinner-label]')).toBeNull();
	expectContract(spinner, 'spinner', { ignore });

	await screen.getByRole('button', { name: 'Add status' }).click();

	const status = screen.getByRole('status');

	expect(status.element()).toBe(spinner);
	expect(document.querySelectorAll('[role="status"]')).toHaveLength(1);
	await expect.element(status).not.toHaveAttribute('aria-hidden');
	await expect.element(status).toHaveAttribute('data-state', 'labelled');
	await expect.element(status).toHaveTextContent('Importing transactions');
	expectContract(spinner, 'spinner', { ignore });
});

test('keeps the label out of sight with structural CSS', async () => {
	await render(SpinnerTestHost);
	await document.querySelector<HTMLButtonElement>('button')!.click();

	const label = document.querySelector<HTMLElement>('[data-ui-spinner-label]')!;
	const box = label.getBoundingClientRect();

	expect(getComputedStyle(label).position).toBe('absolute');
	expect(box.width).toBeLessThanOrEqual(1);
	expect(box.height).toBeLessThanOrEqual(1);
});

test('treats an empty label as decorative', async () => {
	const screen = await render(SpinnerTestHost);

	await screen.getByRole('button', { name: 'Add empty status' }).click();

	const spinner = document.querySelector<HTMLElement>('[data-ui-spinner]')!;

	expect(spinner).toHaveAttribute('aria-hidden', 'true');
	expect(spinner).not.toHaveAttribute('role');
	expect(spinner).toHaveAttribute('data-state', 'decorative');
	expect(document.querySelectorAll('[role="status"]')).toHaveLength(0);
	expect(spinner.querySelector('[data-ui-spinner-label]')).toBeNull();
});
