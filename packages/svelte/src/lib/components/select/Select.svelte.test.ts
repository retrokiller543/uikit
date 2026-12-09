import { expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { expectContract } from '../../test/contract.js';
import SelectTestHost from './SelectTestHost.svelte';

const form = () => document.querySelector<HTMLFormElement>('#select-form')!;
const submitted = () => [...new FormData(form()).entries()];

test('renders a native select with options and option groups', async () => {
	const screen = await render(SelectTestHost, { initial: 'sek' });
	const select = screen.getByRole('combobox', { name: 'Currency' });
	const element = select.element() as HTMLSelectElement;

	expect(element.localName).toBe('select');
	expect([...element.options].map((option) => option.value)).toEqual(['sek', 'eur', 'old']);
	expect(element.querySelector('optgroup')?.label).toBe('Euro area');
	expect(element.options[2].disabled).toBe(true);
	await expect.element(select).toHaveValue('sek');
});

test('forwards class and other attributes to the select', async () => {
	const screen = await render(SelectTestHost, { initial: 'sek' });
	const select = screen.getByTestId('select');

	await expect.element(select).toHaveClass('custom-select');
	await expect.element(select).toHaveAttribute('name', 'currency');
	await expect.element(select).toHaveAttribute('id', 'currency');
});

test('binds the chosen value, calls onchange after it and submits it', async () => {
	const onchange = vi.fn();
	const screen = await render(SelectTestHost, { initial: 'sek', onchange });
	const select = screen.getByRole('combobox', { name: 'Currency' });

	await select.selectOptions('eur');

	await expect.element(screen.getByTestId('value')).toHaveTextContent('eur');
	expect(onchange).toHaveBeenCalledWith('eur');
	expect(submitted()).toEqual([['currency', 'eur']]);
});

test('shows the placeholder while there is no value and blocks a required submit', async () => {
	const screen = await render(SelectTestHost, { placeholder: 'Pick one', required: true });
	const select = screen.getByRole('combobox', { name: 'Currency' });
	const element = select.element() as HTMLSelectElement;
	const placeholder = element.options[0];

	expect(placeholder.value).toBe('');
	expect(placeholder.disabled).toBe(true);
	expect(placeholder.selected).toBe(true);
	expect(element.checkValidity()).toBe(false);
	await expect.element(select).toHaveAttribute('data-placeholder');

	await select.selectOptions('sek');

	expect(element.checkValidity()).toBe(true);
	await expect.element(select).not.toHaveAttribute('data-placeholder');
	await expect.element(screen.getByTestId('value')).toHaveTextContent('sek');
});

test('follows a value set by the parent and keeps it while options change', async () => {
	const screen = await render(SelectTestHost, { initial: 'sek', placeholder: 'Pick one' });
	const select = screen.getByRole('combobox', { name: 'Currency' });

	await screen.getByRole('button', { name: 'Set euro' }).click();
	await expect.element(select).toHaveValue('eur');

	await screen.getByRole('button', { name: 'Add yen' }).click();
	await expect.element(screen.getByRole('option', { name: 'Yen' })).toBeInTheDocument();
	await expect.element(select).toHaveValue('eur');

	await screen.getByRole('button', { name: 'Clear' }).click();
	await expect.element(select).toHaveValue('');
	await expect.element(select).toHaveAttribute('data-placeholder');
});

test('restores the initial bound value after a native form reset', async () => {
	const screen = await render(SelectTestHost, { initial: 'sek' });
	const select = screen.getByRole('combobox', { name: 'Currency' });

	await select.selectOptions('eur');
	await screen.getByRole('button', { name: 'Reset' }).click();

	await expect.element(select).toHaveValue('sek');
	await expect.element(screen.getByTestId('value')).toHaveTextContent('sek');
});

test('restores the placeholder after a reset when nothing was selected', async () => {
	const screen = await render(SelectTestHost, { placeholder: 'Pick one' });
	const select = screen.getByRole('combobox', { name: 'Currency' });

	await select.selectOptions('eur');
	await screen.getByRole('button', { name: 'Reset' }).click();

	await expect.element(select).toHaveValue('');
	await expect.element(screen.getByTestId('value')).toHaveTextContent('none');
});

test('restores an uncontrolled defaultValue after a native form reset', async () => {
	const screen = await render(SelectTestHost, { mode: 'default', initial: 'eur' });
	const select = screen.getByRole('combobox', { name: 'Currency' });

	await expect.element(select).toHaveValue('eur');
	await select.selectOptions('sek');
	await screen.getByRole('button', { name: 'Reset' }).click();

	await expect.element(select).toHaveValue('eur');
	expect(submitted()).toEqual([['currency', 'eur']]);
});

test('mounts with a bound undefined value', async () => {
	const screen = await render(SelectTestHost, { placeholder: 'Pick one' });

	await expect.element(screen.getByRole('combobox', { name: 'Currency' })).toHaveValue('');
	await expect.element(screen.getByTestId('value')).toHaveTextContent('none');
});

test('selects the first enabled option without a placeholder and restores it on reset', async () => {
	const screen = await render(SelectTestHost);
	const select = screen.getByRole('combobox', { name: 'Currency' });

	await expect.element(select).toHaveValue('sek');
	await expect.element(screen.getByTestId('value')).toHaveTextContent('sek');

	await select.selectOptions('eur');
	await screen.getByRole('button', { name: 'Reset', exact: true }).click();

	await expect.element(select).toHaveValue('sek');
	await expect.element(screen.getByTestId('value')).toHaveTextContent('sek');
});

test('disables the placeholder only when required', async () => {
	const required = await render(SelectTestHost, { placeholder: 'Pick one', required: true });
	const first = required.getByRole('combobox').element() as HTMLSelectElement;
	expect(first.options[0].disabled).toBe(true);
	await required.unmount();

	const screen = await render(SelectTestHost, { initial: 'sek', placeholder: 'Pick one' });
	const select = screen.getByRole('combobox', { name: 'Currency' });
	const element = select.element() as HTMLSelectElement;

	expect(element.options[0].disabled).toBe(false);
	await select.selectOptions('');

	await expect.element(screen.getByTestId('value')).toHaveTextContent('none');
	await expect.element(select).toHaveAttribute('data-placeholder');
	expect(element.checkValidity()).toBe(true);
	expect(submitted()).toEqual([['currency', '']]);
});

test('resets a select that belongs to a form through its form attribute', async () => {
	const screen = await render(SelectTestHost, { mode: 'external', initial: 'eur' });
	const select = screen.getByRole('combobox');
	const element = select.element() as HTMLSelectElement;

	expect(element.form).toBe(form());
	expect(form().contains(element)).toBe(false);
	await select.selectOptions('sek');
	await screen.getByRole('button', { name: 'Reset', exact: true }).click();

	await expect.element(select).toHaveValue('eur');
});

test('ignores the reset of another form', async () => {
	const screen = await render(SelectTestHost, { initial: 'sek' });
	const select = screen.getByRole('combobox', { name: 'Currency' });

	await select.selectOptions('eur');
	await screen.getByRole('button', { name: 'Reset other' }).click();
	await new Promise((resolve) => setTimeout(resolve, 50));

	await expect.element(select).toHaveValue('eur');
	await expect.element(screen.getByTestId('value')).toHaveTextContent('eur');
});

test('keeps to its contract', async () => {
	const screen = await render(SelectTestHost, { placeholder: 'Pick one' });

	expectContract(screen.getByRole('combobox').element(), 'select', { ignore: ['data-testid'] });
});
