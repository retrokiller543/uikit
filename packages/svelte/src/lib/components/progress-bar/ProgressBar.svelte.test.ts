import { expect, test } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { expectContract } from '../../test/contract.js';
import ProgressBarTestHost from './ProgressBarTestHost.svelte';

test('is indeterminate until a value is provided, then determinate', async () => {
	const screen = await render(ProgressBarTestHost);
	const progress = screen.getByRole('progressbar', { name: 'Statement upload' });
	const element = progress.element() as HTMLProgressElement;
	const ignore = ['data-testid'];

	expect(element.tagName).toBe('PROGRESS');
	expect(element.max).toBe(10);
	expect(element.position).toBe(-1);
	await expect.element(progress).not.toHaveAttribute('value');
	await expect.element(progress).not.toHaveAttribute('role');
	await expect.element(progress).not.toHaveAttribute('aria-valuenow');
	await expect.element(progress).toHaveAttribute('data-ui-progress-bar');
	await expect.element(progress).toHaveAttribute('data-state', 'indeterminate');
	await expect.element(progress).toHaveClass('custom-progress', { exact: true });
	expectContract(element, 'progress-bar', { ignore });

	await screen.getByRole('button', { name: 'Report progress' }).click();

	expect(element.value).toBe(4);
	expect(element.position).toBe(0.4);
	await expect.element(progress).toHaveAttribute('value', '4');
	await expect.element(progress).toHaveAttribute('data-state', 'determinate');
	expectContract(element, 'progress-bar', { ignore });
});
