import { expect, test } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { expectContract } from '../../test/contract.js';
import MeterTestHost from './MeterTestHost.svelte';

test('renders a named native gauge with its range and thresholds', async () => {
	const screen = await render(MeterTestHost);
	const meter = screen.getByRole('meter', { name: 'Storage used' });
	const element = meter.element() as HTMLMeterElement;

	expect(element.tagName).toBe('METER');
	expect(element.value).toBe(68);
	expect(element.min).toBe(0);
	expect(element.max).toBe(100);
	expect(element.low).toBe(25);
	expect(element.high).toBe(80);
	expect(element.optimum).toBe(50);
	await expect.element(meter).toHaveAttribute('data-ui-meter');
	await expect.element(meter).toHaveClass('custom-meter', { exact: true });
	await expect.element(meter).not.toHaveAttribute('role');
	await expect.element(meter).not.toHaveAttribute('aria-valuenow');
	expectContract(element, 'meter', { ignore: ['data-testid'] });
});
