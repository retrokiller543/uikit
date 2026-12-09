import { expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { expectContract } from '../../test/contract.js';
import CheckboxGroupTestHost from './CheckboxGroupTestHost.svelte';
import CheckboxGroupFormHost from './CheckboxGroupFormHost.svelte';

const submitted = () => [
	...new FormData(document.querySelector<HTMLFormElement>('#checkbox-group-form')!).entries()
];

test('renders a fieldset named by its legend with native checkboxes sharing one name', async () => {
	const screen = await render(CheckboxGroupTestHost, { initial: ['sms'] });
	const group = screen.getByRole('group', { name: 'Notify me by' });
	const boxes = screen.getByRole('checkbox').elements() as HTMLInputElement[];

	expect(group.element().localName).toBe('fieldset');
	expect(group.element()).not.toHaveAttribute('role');
	expect(boxes.map((box) => box.name)).toEqual(['channels', 'channels', 'channels']);
	expect(boxes.map((box) => box.checked)).toEqual([false, true, false]);
	expect(boxes.every((box) => box.getAttribute('aria-checked') === null)).toBe(true);
});

test('forwards class and other attributes to the fieldset', async () => {
	const screen = await render(CheckboxGroupTestHost);
	const group = screen.getByRole('group', { name: 'Notify me by' });

	await expect.element(group).toHaveClass('custom-group');
	await expect.element(group).toHaveAttribute('data-testid', 'group');
});

test('adds and removes values and reports each change', async () => {
	const onvaluechange = vi.fn((value: readonly string[], event: Event) => ({
		value,
		input: event.currentTarget
	}));
	const screen = await render(CheckboxGroupTestHost, { onvaluechange });

	await screen.getByRole('checkbox', { name: 'Push' }).click();
	await screen.getByRole('checkbox', { name: 'Email' }).click();
	await expect.element(screen.getByTestId('value')).toHaveTextContent('push,email');

	await screen.getByRole('checkbox', { name: 'Push' }).click();

	await expect.element(screen.getByTestId('value')).toHaveTextContent('email');
	expect(onvaluechange.mock.results.map((result) => result.value.value)).toEqual([
		['push'],
		['push', 'email'],
		['email']
	]);
	expect(onvaluechange.mock.results[2].value.input).toBe(
		screen.getByRole('checkbox', { name: 'Push' }).element()
	);
});

test('submits every checked value with the form', async () => {
	const screen = await render(CheckboxGroupTestHost);

	expect(submitted()).toEqual([]);

	await screen.getByRole('checkbox', { name: 'Email' }).click();
	await screen.getByRole('checkbox', { name: 'Push' }).click();

	expect(submitted()).toEqual([
		['channels', 'email'],
		['channels', 'push']
	]);
});

test('requires at least one option while required', async () => {
	const screen = await render(CheckboxGroupTestHost, { required: true });
	const email = screen.getByRole('checkbox', { name: 'Email' });
	const push = screen.getByRole('checkbox', { name: 'Push' });

	await expect.element(email).toBeRequired();
	expect((email.element() as HTMLInputElement).checkValidity()).toBe(false);

	await email.click();

	await expect.element(push).not.toBeRequired();
	expect((push.element() as HTMLInputElement).checkValidity()).toBe(true);
	expect((email.element() as HTMLInputElement).checkValidity()).toBe(true);
});

test('references the description from the input, outside the label', async () => {
	const screen = await render(CheckboxGroupTestHost);
	const email = screen.getByRole('checkbox', { name: 'Email' });

	await expect.element(email).toHaveAccessibleDescription('Sent daily');
	const description = document.querySelector('[data-ui-checkbox-group-description]')!;
	expect(description.closest('label')).toBeNull();
	expect(email.element().getAttribute('aria-describedby')).toBe(description.id);
});

test('restores the initial selection after a native form reset', async () => {
	const screen = await render(CheckboxGroupTestHost, { initial: ['email'] });

	await screen.getByRole('checkbox', { name: 'Email' }).click();
	await screen.getByRole('checkbox', { name: 'Push' }).click();
	await expect.element(screen.getByTestId('value')).toHaveTextContent('push');

	await screen.getByRole('button', { name: 'Reset' }).click();

	await expect.element(screen.getByRole('checkbox', { name: 'Email' })).toBeChecked();
	await expect.element(screen.getByRole('checkbox', { name: 'Push' })).not.toBeChecked();
	await expect.element(screen.getByTestId('value')).toHaveTextContent('email');
});

test('follows a value set by the parent and an option that becomes disabled', async () => {
	const screen = await render(CheckboxGroupTestHost, { initial: ['email'] });

	await screen.getByRole('button', { name: 'Select push externally' }).click();
	await expect.element(screen.getByRole('checkbox', { name: 'Push' })).toBeChecked();
	await expect.element(screen.getByRole('checkbox', { name: 'Email' })).not.toBeChecked();

	await screen.getByRole('button', { name: 'Disable SMS' }).click();
	const sms = screen.getByRole('checkbox', { name: 'SMS' });
	await expect.element(sms).toBeDisabled();
	expect(sms.element().closest('[data-ui-checkbox-group-option]')).toHaveAttribute('data-disabled');
});

test('disables every checkbox with the group', async () => {
	const screen = await render(CheckboxGroupTestHost, { disabled: true });
	const boxes = screen.getByRole('checkbox').elements() as HTMLInputElement[];

	expect(boxes).toHaveLength(3);
	expect(boxes.every((box) => box.disabled)).toBe(true);
	expect(screen.getByRole('group', { name: 'Notify me by' }).element()).toHaveAttribute(
		'data-disabled'
	);
});

test('renders the option snippet in the label without changing the input', async () => {
	const screen = await render(CheckboxGroupTestHost, { custom: true, initial: ['push'] });
	const push = screen.getByRole('checkbox', { name: '! Push (on)' });

	await expect.element(screen.getByTestId('custom-email')).toHaveTextContent('@ Email');
	await expect.element(push).toBeChecked();
	await expect.element(push).toHaveAttribute('name', 'channels');
	await expect.element(push).toHaveAttribute('value', 'push');

	await screen.getByRole('checkbox', { name: '@ Email' }).click();
	await expect.element(screen.getByRole('checkbox', { name: '@ Email (on)' })).toBeChecked();
});

test('keeps to its contract', async () => {
	const screen = await render(CheckboxGroupTestHost, { initial: ['email'] });
	const root = screen.getByRole('group', { name: 'Notify me by' }).element();

	expectContract(root, 'checkbox-group', { ignore: ['data-testid'] });
});

const box = (screen: Awaited<ReturnType<typeof render>>, name: string) =>
	screen.getByRole('checkbox', { name });

test('mounts with a bound undefined value', async () => {
	const screen = await render(CheckboxGroupFormHost, { bound: true });

	await expect.element(box(screen, 'Email')).not.toBeChecked();
	await box(screen, 'Email').click();
	await expect.element(box(screen, 'Email')).toBeChecked();
});

test('restores an uncontrolled defaultValue after a native form reset', async () => {
	const screen = await render(CheckboxGroupFormHost, { defaultValue: ['email'] });

	await box(screen, 'Email').click();
	await box(screen, 'Push').click();
	await screen.getByRole('button', { name: 'Reset' }).click();

	await expect.element(box(screen, 'Email')).toBeChecked();
	await expect.element(box(screen, 'Push')).not.toBeChecked();
});

test('submits and resets inside an ancestor form without a form attribute', async () => {
	const screen = await render(CheckboxGroupFormHost, { defaultValue: ['email'] });
	const form = document.querySelector<HTMLFormElement>('#checkbox-nested-form')!;

	await box(screen, 'Push').click();
	expect([...new FormData(form).entries()]).toEqual([
		['channels', 'email'],
		['channels', 'push']
	]);

	await screen.getByRole('button', { name: 'Reset' }).click();

	await expect.element(box(screen, 'Push')).not.toBeChecked();
	expect([...new FormData(form).entries()]).toEqual([['channels', 'email']]);
});

test('requires an option again after a reset to nothing', async () => {
	const screen = await render(CheckboxGroupFormHost, { required: true });

	await box(screen, 'Email').click();
	await expect.element(box(screen, 'Push')).not.toBeRequired();
	await screen.getByRole('button', { name: 'Reset' }).click();

	await expect.element(box(screen, 'Email')).not.toBeChecked();
	await expect.element(box(screen, 'Email')).toBeRequired();
	await expect.element(box(screen, 'Push')).toBeRequired();
});

test('is not satisfied by a value that matches no option', async () => {
	const screen = await render(CheckboxGroupTestHost, { required: true, initial: ['gone'] });

	await expect.element(box(screen, 'Email')).toBeRequired();
	expect((box(screen, 'Email').element() as HTMLInputElement).checkValidity()).toBe(false);
});
