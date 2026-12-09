import { expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { userEvent } from 'vitest/browser';
import { expectContract } from '../../test/contract.js';
import RadioGroupTestHost from './RadioGroupTestHost.svelte';
import RadioGroupFormHost from './RadioGroupFormHost.svelte';

const submitted = () => [
	...new FormData(document.querySelector<HTMLFormElement>('#radio-form')!).entries()
];

test('renders a fieldset named by its legend with native radios sharing one name', async () => {
	const screen = await render(RadioGroupTestHost, { initial: 'eur' });
	const group = screen.getByRole('group', { name: 'Currency' });
	const radios = screen.getByRole('radio').elements() as HTMLInputElement[];

	expect(group.element().localName).toBe('fieldset');
	expect(group.element()).not.toHaveAttribute('role');
	expect(radios.map((radio) => radio.name)).toEqual(['currency', 'currency', 'currency']);
	expect(radios.map((radio) => radio.checked)).toEqual([false, true, false]);
	expect(radios.every((radio) => radio.getAttribute('aria-checked') === null)).toBe(true);
	await expect.element(screen.getByRole('radio', { name: 'US dollar' })).toBeVisible();
});

test('forwards class and other attributes to the fieldset', async () => {
	const screen = await render(RadioGroupTestHost);
	const group = screen.getByRole('group', { name: 'Currency' });

	await expect.element(group).toHaveClass('custom-group');
	await expect.element(group).toHaveAttribute('data-testid', 'group');
});

test('moves between radios with the arrow keys and reports the change', async () => {
	const onvaluechange = vi.fn((value: string, event: Event) => ({
		value,
		input: event.currentTarget
	}));
	const screen = await render(RadioGroupTestHost, { initial: 'usd', onvaluechange });
	const usd = screen.getByRole('radio', { name: 'US dollar' });

	(usd.element() as HTMLElement).focus();
	await userEvent.keyboard('{ArrowDown}');

	await expect.element(screen.getByRole('radio', { name: 'Euro' })).toBeChecked();
	await expect.element(screen.getByTestId('value')).toHaveTextContent('eur');
	expect(onvaluechange).toHaveBeenCalledTimes(1);
	expect(onvaluechange).toHaveReturnedWith({
		value: 'eur',
		input: screen.getByRole('radio', { name: 'Euro' }).element()
	});
});

test('submits the selected value with the form and honours required', async () => {
	const screen = await render(RadioGroupTestHost, { required: true });
	const radio = screen.getByRole('radio', { name: 'Pound' });
	const input = radio.element() as HTMLInputElement;

	await expect.element(radio).toBeRequired();
	expect(input.form).toBe(document.querySelector('#radio-form'));
	expect(input.checkValidity()).toBe(false);
	expect(submitted()).toEqual([]);

	await radio.click();

	expect(input.checkValidity()).toBe(true);
	expect(submitted()).toEqual([['currency', 'gbp']]);
});

test('references the description from the input, outside the label', async () => {
	const screen = await render(RadioGroupTestHost);
	const radio = screen.getByRole('radio', { name: 'US dollar' });

	await expect.element(radio).toHaveAccessibleDescription('Settles today');
	const description = document.querySelector('[data-ui-radio-group-description]')!;
	expect(description.closest('label')).toBeNull();
	expect(radio.element().getAttribute('aria-describedby')).toBe(description.id);
	expect(screen.getByRole('radio', { name: 'Euro' }).element()).not.toHaveAttribute(
		'aria-describedby'
	);
});

test('restores the initial selection after a native form reset', async () => {
	const screen = await render(RadioGroupTestHost, { initial: 'usd' });

	await screen.getByRole('radio', { name: 'Pound' }).click();
	await expect.element(screen.getByTestId('value')).toHaveTextContent('gbp');

	await screen.getByRole('button', { name: 'Reset' }).click();

	await expect.element(screen.getByRole('radio', { name: 'US dollar' })).toBeChecked();
	await expect.element(screen.getByTestId('value')).toHaveTextContent('usd');
});

test('clears the selection on reset when nothing was selected', async () => {
	const screen = await render(RadioGroupTestHost);

	await screen.getByRole('radio', { name: 'Euro' }).click();
	await screen.getByRole('button', { name: 'Reset' }).click();

	await expect.element(screen.getByRole('radio', { name: 'Euro' })).not.toBeChecked();
	await expect.element(screen.getByTestId('value')).toHaveTextContent('none');
});

test('follows a value set by the parent and an option that becomes disabled', async () => {
	const screen = await render(RadioGroupTestHost, { initial: 'usd' });

	await screen.getByRole('button', { name: 'Select pound externally' }).click();
	await expect.element(screen.getByRole('radio', { name: 'Pound' })).toBeChecked();
	await expect.element(screen.getByRole('radio', { name: 'US dollar' })).not.toBeChecked();

	await screen.getByRole('button', { name: 'Disable euro' }).click();
	const euro = screen.getByRole('radio', { name: 'Euro' });
	await expect.element(euro).toBeDisabled();
	expect(euro.element().closest('[data-ui-radio-group-option]')).toHaveAttribute('data-disabled');
	await expect.element(screen.getByRole('radio', { name: 'Pound' })).toBeEnabled();
});

test('disables every radio with the group', async () => {
	const screen = await render(RadioGroupTestHost, { disabled: true });

	const radios = screen.getByRole('radio').elements() as HTMLInputElement[];

	expect(radios).toHaveLength(3);
	expect(radios.every((radio) => radio.disabled)).toBe(true);
	expect(screen.getByRole('group', { name: 'Currency' }).element()).toHaveAttribute(
		'data-disabled'
	);
});

test('renders the option snippet in the label without changing the input', async () => {
	const screen = await render(RadioGroupTestHost, { custom: true, initial: 'eur' });
	const euro = screen.getByRole('radio', { name: '€ Euro (selected)' });

	await expect.element(screen.getByTestId('custom-usd')).toHaveTextContent('$ US dollar');
	await expect.element(euro).toBeChecked();
	await expect.element(euro).toHaveAttribute('name', 'currency');
	await expect.element(euro).toHaveAttribute('value', 'eur');

	await screen.getByRole('radio', { name: '$ US dollar' }).click();
	await expect.element(screen.getByRole('radio', { name: '$ US dollar (selected)' })).toBeChecked();
});

test('keeps to its contract', async () => {
	const screen = await render(RadioGroupTestHost, { initial: 'usd' });
	const root = screen.getByRole('group', { name: 'Currency' }).element();

	expectContract(root, 'radio-group', { ignore: ['data-testid'] });
});

test('restores an uncontrolled defaultValue after a native form reset', async () => {
	const screen = await render(RadioGroupFormHost, { defaultValue: 'usd' });

	await screen.getByRole('radio', { name: 'Pound' }).click();
	await screen.getByRole('button', { name: 'Reset' }).click();

	await expect.element(screen.getByRole('radio', { name: 'US dollar' })).toBeChecked();
	await expect.element(screen.getByRole('radio', { name: 'Pound' })).not.toBeChecked();
});

test('submits and resets inside an ancestor form without a form attribute', async () => {
	const screen = await render(RadioGroupFormHost, { defaultValue: 'usd' });
	const form = document.querySelector<HTMLFormElement>('#radio-nested-form')!;

	await screen.getByRole('radio', { name: 'Pound' }).click();
	expect([...new FormData(form).entries()]).toEqual([['currency', 'gbp']]);

	await screen.getByRole('button', { name: 'Reset' }).click();

	await expect.element(screen.getByRole('radio', { name: 'US dollar' })).toBeChecked();
	expect([...new FormData(form).entries()]).toEqual([['currency', 'usd']]);
});

test('mounts with a bound undefined value', async () => {
	const screen = await render(RadioGroupFormHost, { bound: true });

	await expect.element(screen.getByRole('radio', { name: 'US dollar' })).not.toBeChecked();
});
