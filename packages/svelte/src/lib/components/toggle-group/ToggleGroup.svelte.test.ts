import { expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { expectContract } from '../../test/contract.js';
import ToggleGroupTestHost from './ToggleGroupTestHost.svelte';

const ignore = ['data-testid'];

test('is a named group of pressed buttons that keeps to its contract', async () => {
	const screen = await render(ToggleGroupTestHost, { defaultValue: 'a' });
	const group = screen.getByRole('group', { name: 'Letters' });
	const alpha = screen.getByRole('button', { name: /Alpha/ });

	await expect.element(group).toHaveAttribute('id', 'group');
	await expect.element(group).toHaveClass('custom-group', { exact: true });
	await expect.element(group).toHaveAttribute('data-type', 'single');
	await expect.element(alpha).toHaveAttribute('type', 'button');
	await expect.element(alpha).toHaveAttribute('aria-pressed', 'true');
	await expect.element(alpha).toHaveAttribute('data-state', 'on');
	await expect
		.element(screen.getByRole('button', { name: /Beta/ }))
		.toHaveAttribute('aria-pressed', 'false');
	expect(screen.getByRole('button').elements()).toHaveLength(3);
	expectContract(group.element(), 'toggle-group', { ignore });
});

test('single selection moves and clears when the pressed item is pressed again', async () => {
	const screen = await render(ToggleGroupTestHost, { defaultValue: 'a' });
	const alpha = screen.getByRole('button', { name: /Alpha/ });
	const beta = screen.getByRole('button', { name: /Beta/ });

	await beta.click();
	await expect.element(beta).toHaveAttribute('aria-pressed', 'true');
	await expect.element(alpha).toHaveAttribute('aria-pressed', 'false');
	await beta.click();
	await expect.element(beta).toHaveAttribute('aria-pressed', 'false');
});

test('a required single group keeps its selection', async () => {
	const onvaluechange = vi.fn();
	const screen = await render(ToggleGroupTestHost, {
		defaultValue: 'a',
		required: true,
		onvaluechange
	});
	const alpha = screen.getByRole('button', { name: /Alpha/ });

	await alpha.click();
	await expect.element(alpha).toHaveAttribute('aria-pressed', 'true');
	expect(onvaluechange).not.toHaveBeenCalled();
	await screen.getByRole('button', { name: /Beta/ }).click();
	await expect.element(alpha).toHaveAttribute('aria-pressed', 'false');
});

test('multiple selection adds and removes values', async () => {
	const screen = await render(ToggleGroupTestHost, { type: 'multiple', bound: true, value: [] });
	const alpha = screen.getByRole('button', { name: /Alpha/ });
	const beta = screen.getByRole('button', { name: /Beta/ });

	await expect.element(screen.getByRole('group')).toHaveAttribute('data-type', 'multiple');
	await alpha.click();
	await beta.click();
	await expect.element(screen.getByTestId('bound')).toHaveTextContent('["a","b"]');
	await alpha.click();
	await expect.element(screen.getByTestId('bound')).toHaveTextContent('["b"]');
	await expect.element(alpha).toHaveAttribute('aria-pressed', 'false');
	expectContract(screen.getByRole('group').element(), 'toggle-group', { ignore });
});

test('starts from defaultValue', async () => {
	const screen = await render(ToggleGroupTestHost, { type: 'multiple', defaultValue: ['a', 'b'] });

	await expect
		.element(screen.getByRole('button', { name: /Alpha/ }))
		.toHaveAttribute('aria-pressed', 'true');
	await expect
		.element(screen.getByRole('button', { name: /Beta/ }))
		.toHaveAttribute('aria-pressed', 'true');
});

test('binds a single value in both directions', async () => {
	const screen = await render(ToggleGroupTestHost, { bound: true, value: 'b' });

	await expect
		.element(screen.getByRole('button', { name: /Beta/ }))
		.toHaveAttribute('aria-pressed', 'true');
	await screen.getByRole('button', { name: /Alpha/ }).click();
	await expect.element(screen.getByTestId('bound')).toHaveTextContent('"a"');
});

test('reports the change with its value, option, data and source', async () => {
	const onvaluechange = vi.fn();
	const screen = await render(ToggleGroupTestHost, { defaultValue: 'a', onvaluechange });

	await screen.getByRole('button', { name: /Beta/ }).click();
	expect(onvaluechange).toHaveBeenCalledOnce();
	expect(onvaluechange.mock.calls[0][0]).toMatchObject({
		value: 'b',
		previousValue: 'a',
		source: 'pointer',
		option: { value: 'b', data: { hint: 'second' } }
	});
	expect(onvaluechange.mock.calls[0][0].button).toBe(
		screen.getByRole('button', { name: /Beta/ }).element()
	);
});

test('reports keyboard activation', async () => {
	const onvaluechange = vi.fn();
	const screen = await render(ToggleGroupTestHost, { type: 'multiple', onvaluechange });

	screen.getByRole('button', { name: /Alpha/ }).element().focus();
	await (await import('vitest/browser')).userEvent.keyboard('{Enter}');
	expect(onvaluechange.mock.calls[0][0]).toMatchObject({
		value: ['a'],
		previousValue: [],
		source: 'keyboard'
	});
});

test('the option snippet receives data and state but the name stays the label', async () => {
	const screen = await render(ToggleGroupTestHost, { defaultValue: 'a' });
	const alpha = screen.getByRole('button', { name: /Alpha/ });

	await expect.element(alpha).toHaveTextContent('Alpha*first');
	await screen.getByRole('button', { name: /Beta/ }).click();
	await expect.element(alpha).toHaveTextContent('Alphafirst');
});

test('a disabled option does not change the selection', async () => {
	const onvaluechange = vi.fn();
	const screen = await render(ToggleGroupTestHost, { onvaluechange });
	const gamma = screen.getByRole('button', { name: /Gamma/ });

	await expect.element(gamma).toBeDisabled();
	await expect.element(gamma).toHaveAttribute('data-disabled');
	await gamma.click({ force: true });
	expect(onvaluechange).not.toHaveBeenCalled();
});

test('a disabled group disables every item and keeps the selection', async () => {
	const onvaluechange = vi.fn();
	const screen = await render(ToggleGroupTestHost, {
		disabled: true,
		defaultValue: 'a',
		onvaluechange
	});

	await expect.element(screen.getByRole('group')).toHaveAttribute('data-disabled');
	for (const button of screen.getByRole('button').elements()) {
		expect((button as HTMLButtonElement).disabled).toBe(true);
	}
	await screen.getByRole('button', { name: /Beta/ }).click({ force: true });
	expect(onvaluechange).not.toHaveBeenCalled();
	await expect
		.element(screen.getByRole('button', { name: /Alpha/ }))
		.toHaveAttribute('aria-pressed', 'true');
	expectContract(screen.getByRole('group').element(), 'toggle-group', { ignore });
});

test('follows a parent-driven value', async () => {
	const screen = await render(ToggleGroupTestHost, { bound: true, value: 'a' });
	const alpha = screen.getByRole('button', { name: /Alpha/ });
	const beta = screen.getByRole('button', { name: /Beta/ });

	await screen.rerender({ bound: true, value: 'b' });
	await expect.element(beta).toHaveAttribute('aria-pressed', 'true');
	await expect.element(alpha).toHaveAttribute('aria-pressed', 'false');
	await screen.rerender({ bound: true, value: undefined });
	await expect.element(beta).toHaveAttribute('aria-pressed', 'false');
});

test('follows options that change after mount', async () => {
	const screen = await render(ToggleGroupTestHost, {
		bound: true,
		value: 'a',
		options: [{ value: 'a', label: 'Alpha', data: { hint: 'one' } }]
	});

	expect(screen.getByRole('button').elements()).toHaveLength(1);
	await screen.rerender({
		bound: true,
		value: 'a',
		options: [
			{ value: 'a', label: 'Alpha', data: { hint: 'one' } },
			{ value: 'z', label: 'Zeta', data: { hint: 'last' } }
		]
	});
	expect(screen.getByRole('button').elements()).toHaveLength(2);
	await expect
		.element(screen.getByRole('button', { name: /Alpha/ }))
		.toHaveAttribute('aria-pressed', 'true');
	await screen.getByRole('button', { name: /Zeta/ }).click();
	await expect.element(screen.getByTestId('bound')).toHaveTextContent('"z"');
});

test('rejects an empty option value', async () => {
	vi.spyOn(console, 'error').mockImplementation(() => {});
	await expect(
		render(ToggleGroupTestHost, { options: [{ value: ' ', label: 'Blank', data: { hint: '' } }] })
	).rejects.toThrow('non-empty');
});

test('mounts with a bound undefined value in single mode', async () => {
	const screen = await render(ToggleGroupTestHost, { bound: true, value: undefined });

	expect(screen.getByRole('button', { name: /Alpha/ }).element()).toBeTruthy();
	await screen.getByRole('button', { name: /Alpha/ }).click();
	await expect.element(screen.getByTestId('bound')).toHaveTextContent('"a"');
});

test('mounts with a bound undefined value in multiple mode and reports plain arrays', async () => {
	const onvaluechange = vi.fn();
	const screen = await render(ToggleGroupTestHost, {
		type: 'multiple',
		bound: true,
		value: undefined,
		onvaluechange
	});

	await screen.getByRole('button', { name: /Alpha/ }).click();
	await screen.getByRole('button', { name: /Beta/ }).click();
	await expect.element(screen.getByTestId('bound')).toHaveTextContent('["a","b"]');
	const [first, second] = onvaluechange.mock.calls.map(([change]) => change);
	expect(first.previousValue).toEqual([]);
	expect(second.previousValue).toEqual(['a']);
	expect(Array.isArray(second.previousValue)).toBe(true);
	expect(second.previousValue).not.toBe(second.value);
});
