import { expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { expectContract } from '../../test/contract.js';
import DatePickerAdapterTestHost from './DatePickerAdapterTestHost.svelte';
import DatePickerFieldTestHost from './DatePickerFieldTestHost.svelte';
import DatePickerTestHost from './DatePickerTestHost.svelte';

test('binds native user changes and submits canonical ISO through an external form', async () => {
	const oninput = vi.fn((event: Event) => (event.currentTarget as HTMLInputElement).value);
	const onchange = vi.fn((event: Event) => (event.currentTarget as HTMLInputElement).value);
	const screen = await render(DatePickerTestHost, { required: true, oninput, onchange });
	const control = screen.getByLabelText('Booking date');

	await expect.element(control).toHaveAttribute('type', 'date');
	await expect.element(control).toHaveAttribute('name', 'bookingDate');
	await expect.element(control).toHaveAttribute('form', 'date-form');
	await expect.element(control).toBeRequired();
	await control.fill('2024-02-29');

	await expect.element(control).toHaveValue('2024-02-29');
	await expect.element(screen.getByTestId('date-value')).toHaveTextContent('2024-02-29');
	expect(oninput).toHaveReturnedWith('2024-02-29');
	expect(onchange).toHaveReturnedWith('2024-02-29');
	expect(new FormData(document.querySelector('form')!).get('bookingDate')).toBe('2024-02-29');

	await control.fill('');
	await expect.element(screen.getByTestId('date-value')).toHaveTextContent('empty');
	expect((control.element() as HTMLInputElement).checkValidity()).toBe(false);
});

test('preserves bounds, readonly, disabled, and native constraint validation', async () => {
	const screen = await render(DatePickerTestHost, {
		initialValue: '2026-08-31',
		min: '2026-01-01',
		max: '2026-12-31',
		readonly: true,
		disabled: true
	});
	const control = screen.getByLabelText('Booking date');

	await expect.element(control).toHaveAttribute('min', '2026-01-01');
	await expect.element(control).toHaveAttribute('max', '2026-12-31');
	await expect.element(control).toHaveAttribute('readonly');
	await expect.element(control).toBeDisabled();

	(control.element() as HTMLInputElement).disabled = false;
	(control.element() as HTMLInputElement).readOnly = false;
	await control.fill('2027-01-01');
	expect((control.element() as HTMLInputElement).validity.rangeOverflow).toBe(true);
});

test('synchronizes controlled state to native reset without emitting user events', async () => {
	const oninput = vi.fn();
	const onchange = vi.fn();
	const screen = await render(DatePickerTestHost, { oninput, onchange });
	const control = screen.getByLabelText('Booking date');

	await control.fill('2026-09-30');
	oninput.mockClear();
	onchange.mockClear();
	await screen.getByRole('button', { name: 'Reset' }).click();

	await expect.element(control).toHaveValue('2026-08-31');
	await expect.element(screen.getByTestId('date-value')).toHaveTextContent('2026-08-31');
	expect(oninput).not.toHaveBeenCalled();
	expect(onchange).not.toHaveBeenCalled();
});

test('restores default state and does not emit for programmatic bound changes', async () => {
	const onchange = vi.fn();
	const defaultScreen = await render(DatePickerTestHost, { mode: 'default', onchange });
	const defaultControl = defaultScreen.getByLabelText('Booking date');

	await defaultControl.fill('2026-09-30');
	onchange.mockClear();
	await defaultScreen.getByRole('button', { name: 'Reset' }).click();
	await expect.element(defaultControl).toHaveValue('2026-08-31');
	expect(onchange).not.toHaveBeenCalled();

	defaultScreen.unmount();
	const controlledScreen = await render(DatePickerTestHost, { onchange });
	const controlledControl = controlledScreen.getByLabelText('Booking date');

	await controlledScreen.getByRole('button', { name: 'Set externally' }).click();
	await expect.element(controlledControl).toHaveValue('2027-01-15');
	expect(onchange).not.toHaveBeenCalled();
});

test('submits adapter-backed values as ISO without exposing the Date representation', async () => {
	const initialValue = new Date();

	initialValue.setUTCHours(18, 30, 0, 0);
	initialValue.setUTCFullYear(2026, 8, 14);
	const screen = await render(DatePickerAdapterTestHost, { initialValue });
	const control = screen.getByLabelText('Settlement date');

	await expect.element(control).toHaveValue('2026-09-14');
	expect(new FormData(document.querySelector('form')!).get('settlementDate')).toBe('2026-09-14');
	await control.fill('2026-10-01');
	expect(new FormData(document.querySelector('form')!).get('settlementDate')).toBe('2026-10-01');
});

test('is the native input, matches its contract and keeps class and attributes on it', async () => {
	const screen = await render(DatePickerFieldTestHost);
	const root = screen.getByTestId('root');
	const input = root.element() as HTMLInputElement;

	expect(input.tagName).toBe('INPUT');
	expect(input.type).toBe('date');
	expect(input).toHaveClass('custom');
	expectContract(input, 'date-picker', { ignore: ['data-testid', 'aria-describedby'] });
});

test('takes a Field label and its required wiring', async () => {
	const screen = await render(DatePickerFieldTestHost);
	const control = screen.getByLabelText('Due date');

	await expect.element(control).toBeRequired();
	await control.fill('2026-05-17');
	await expect.element(screen.getByTestId('date-value')).toHaveTextContent('2026-05-17');
});
