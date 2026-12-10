import { expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-svelte';
import { expectContract } from '../../test/contract.js';
import AccordionModeHost from './AccordionModeHost.svelte';
import AccordionTestHost from './AccordionTestHost.svelte';

const ignore = ['data-testid'];

test('renders headed buttons linked to labelled regions and keeps to its contract', async () => {
	const screen = await render(AccordionTestHost, { defaultValue: 'a', headingLevel: 2 });
	const root = screen.getByTestId('root');
	const alpha = screen.getByRole('button', { name: 'Alpha' });
	const panel = screen.getByRole('region', { name: 'Alpha' });

	await expect.element(root).toHaveAttribute('id', 'acc');
	await expect.element(root).toHaveClass('custom-accordion', { exact: true });
	await expect.element(screen.getByRole('heading', { level: 2, name: 'Alpha' })).toBeVisible();
	expect(screen.getByRole('heading').elements()).toHaveLength(4);
	await expect.element(alpha).toHaveAttribute('aria-expanded', 'true');
	await expect.element(alpha).toHaveAttribute('type', 'button');
	await expect.element(panel).toHaveTextContent('Alpha panel');
	expect(alpha.element().getAttribute('aria-controls')).toBe(panel.element().id);
	expect(panel.element().getAttribute('aria-labelledby')).toBe(alpha.element().id);
	await expect
		.element(screen.getByRole('button', { name: 'Beta' }))
		.toHaveAttribute('aria-expanded', 'false');
	expectContract(root.element(), 'accordion', { ignore });
});

test('heading level defaults to 3', async () => {
	const screen = await render(AccordionTestHost);

	await expect.element(screen.getByRole('heading', { level: 3, name: 'Alpha' })).toBeVisible();
});

test('single mode opens one section and closes the previous', async () => {
	const onvaluechange = vi.fn();
	const screen = await render(AccordionTestHost, { bound: true, onvaluechange });
	const alpha = screen.getByRole('button', { name: 'Alpha' });
	const beta = screen.getByRole('button', { name: 'Beta' });

	await alpha.click();
	await expect.element(screen.getByTestId('value')).toHaveTextContent('a');
	await beta.click();
	await expect.element(beta).toHaveAttribute('aria-expanded', 'true');
	await expect.element(alpha).toHaveAttribute('aria-expanded', 'false');
	await expect.element(screen.getByLabelText('Alpha')).not.toBeVisible();
	expect(onvaluechange).toHaveBeenLastCalledWith(
		expect.objectContaining({
			value: 'b',
			previousValue: 'a',
			source: 'pointer',
			button: beta.element(),
			item: expect.objectContaining({ value: 'b', data: { hint: 'second' } })
		})
	);
});

test('the open section of a non-collapsible accordion cannot close', async () => {
	const onvaluechange = vi.fn();
	const screen = await render(AccordionTestHost, { defaultValue: 'a', onvaluechange });
	const alpha = screen.getByRole('button', { name: 'Alpha' });

	await expect.element(alpha).toHaveAttribute('aria-disabled', 'true');
	await alpha.click({ force: true });
	await expect.element(alpha).toHaveAttribute('aria-expanded', 'true');
	expect(onvaluechange).not.toHaveBeenCalled();
	await expect
		.element(screen.getByRole('button', { name: 'Beta' }))
		.not.toHaveAttribute('aria-disabled');
});

test('a collapsible accordion closes its open section', async () => {
	const onvaluechange = vi.fn();
	const screen = await render(AccordionTestHost, {
		bound: true,
		collapsible: true,
		value: 'a',
		onvaluechange
	});
	const alpha = screen.getByRole('button', { name: 'Alpha' });

	await expect.element(alpha).not.toHaveAttribute('aria-disabled');
	await alpha.click();
	await expect.element(alpha).toHaveAttribute('aria-expanded', 'false');
	await expect.element(screen.getByTestId('value')).toHaveTextContent('');
	expect(onvaluechange).toHaveBeenCalledWith(
		expect.objectContaining({ value: undefined, previousValue: 'a' })
	);
});

test('multiple mode opens sections independently', async () => {
	const onvaluechange = vi.fn();
	const screen = await render(AccordionTestHost, {
		multiple: true,
		bound: true,
		value: ['a'],
		onvaluechange
	});
	const alpha = screen.getByRole('button', { name: 'Alpha' });
	const beta = screen.getByRole('button', { name: 'Beta' });

	await expect.element(screen.getByTestId('root')).toHaveAttribute('data-multiple');
	await expect.element(alpha).not.toHaveAttribute('aria-disabled');
	await beta.click();
	await expect.element(screen.getByTestId('value')).toHaveTextContent('a,b');
	await alpha.click();
	await expect.element(screen.getByTestId('value')).toHaveTextContent('b');
	expect(onvaluechange).toHaveBeenLastCalledWith(
		expect.objectContaining({ value: ['b'], previousValue: ['a', 'b'] })
	);
	expectContract(screen.getByTestId('root').element(), 'accordion', { ignore });
});

test('a disabled item cannot be opened or focused', async () => {
	const screen = await render(AccordionTestHost, { bound: true });
	const gamma = screen.getByRole('button', { name: 'Gamma' });

	await expect.element(gamma).toBeDisabled();
	await gamma.click({ force: true });
	await expect.element(screen.getByTestId('value')).toHaveTextContent('');
	await expect.element(gamma).toHaveAttribute('aria-expanded', 'false');
	expectContract(screen.getByTestId('root').element(), 'accordion', { ignore });
});

test('a disabled accordion disables every header and keeps its value', async () => {
	const screen = await render(AccordionTestHost, { defaultValue: 'a', disabled: true });

	await expect.element(screen.getByTestId('root')).toHaveAttribute('data-disabled');
	for (const button of screen.getByRole('button').elements()) {
		expect((button as HTMLButtonElement).disabled).toBe(true);
	}
	await expect
		.element(screen.getByRole('button', { name: 'Alpha' }))
		.toHaveAttribute('aria-expanded', 'true');
});

test('arrow keys, Home and End move between enabled headers', async () => {
	const screen = await render(AccordionTestHost);
	const alpha = screen.getByRole('button', { name: 'Alpha' });
	const beta = screen.getByRole('button', { name: 'Beta' });
	const delta = screen.getByRole('button', { name: 'Delta' });

	(alpha.element() as HTMLElement).focus();
	await expect.element(alpha).toHaveFocus();
	await userEvent.keyboard('{ArrowDown}');
	await expect.element(beta).toHaveFocus();
	await userEvent.keyboard('{ArrowDown}');
	await expect.element(delta).toHaveFocus();
	await userEvent.keyboard('{ArrowDown}');
	await expect.element(alpha).toHaveFocus();
	await userEvent.keyboard('{ArrowUp}');
	await expect.element(delta).toHaveFocus();
	await userEvent.keyboard('{Home}');
	await expect.element(alpha).toHaveFocus();
	await userEvent.keyboard('{End}');
	await expect.element(delta).toHaveFocus();
});

test('Enter on a focused header toggles it and reports the keyboard', async () => {
	const onvaluechange = vi.fn();
	const screen = await render(AccordionTestHost, { onvaluechange });
	const beta = screen.getByRole('button', { name: 'Beta' });

	(beta.element() as HTMLElement).focus();
	await userEvent.keyboard('{Enter}');
	await expect.element(beta).toHaveAttribute('aria-expanded', 'true');
	expect(onvaluechange).toHaveBeenCalledWith(expect.objectContaining({ source: 'keyboard' }));
});

test('the item and header snippets replace the default contents', async () => {
	const screen = await render(AccordionTestHost, { custom: true, defaultValue: 'b' });

	await expect
		.element(screen.getByRole('region', { name: /Beta/ }))
		.toHaveTextContent('Panel for Beta (second)');
	await expect.element(screen.getByRole('button', { name: 'Beta' })).toBeVisible();
});

test('rejects blank and duplicate item values', async () => {
	const duplicate = [
		{ value: 'a', label: 'A' },
		{ value: 'a', label: 'B' }
	];
	const blank = [{ value: ' ', label: 'A' }];

	await expect(render(AccordionTestHost, { items: duplicate })).rejects.toThrow(/unique/);
	await expect(render(AccordionTestHost, { items: blank })).rejects.toThrow(/non-empty/);
});

test('switching mode on a live instance normalises the open sections', async () => {
	const screen = await render(AccordionTestHost, {
		bound: true,
		multiple: true,
		value: ['a', 'b']
	});
	const alpha = screen.getByRole('button', { name: 'Alpha' });
	const beta = screen.getByRole('button', { name: 'Beta' });
	const delta = screen.getByRole('button', { name: 'Delta' });

	await screen.rerender({ multiple: false });
	await vi.waitFor(() => expect(screen.getByTestId('value').element().textContent).toBe('a'));
	await expect.element(alpha).toHaveAttribute('aria-expanded', 'true');
	await expect.element(beta).toHaveAttribute('aria-expanded', 'false');
	await expect.element(beta).not.toHaveAttribute('aria-disabled');
	await delta.click();
	await expect.element(delta).toHaveAttribute('aria-expanded', 'true');
	await expect.element(alpha).toHaveAttribute('aria-expanded', 'false');

	await screen.rerender({ multiple: true, value: 'd' });
	await vi.waitFor(() => expect(screen.getByTestId('value').element().textContent).toBe('d'));
	await beta.click();
	await expect.element(screen.getByTestId('value')).toHaveTextContent('d,b');
	await expect.element(delta).toHaveAttribute('aria-expanded', 'true');
	await expect.element(beta).toHaveAttribute('aria-expanded', 'true');
});

test('a bound value with no selection becomes an empty array in multiple mode', async () => {
	const screen = await render(AccordionTestHost, { bound: true });

	await expect.element(screen.getByTestId('json')).toHaveTextContent('null');
	await screen.rerender({ multiple: true });
	await vi.waitFor(() => expect(screen.getByTestId('json').element().textContent).toBe('[]'));
});

test('switching mode on an uncontrolled instance keeps the panels consistent', async () => {
	const screen = await render(AccordionModeHost);
	const alpha = screen.getByRole('button', { name: 'Alpha' });
	const beta = screen.getByRole('button', { name: 'Beta' });

	await expect.element(alpha).toHaveAttribute('aria-disabled', 'true');
	await screen.rerender({ multiple: true });
	await expect.element(alpha).toHaveAttribute('aria-expanded', 'true');
	await expect.element(alpha).not.toHaveAttribute('aria-disabled');
	await beta.click();
	await expect.element(beta).toHaveAttribute('aria-expanded', 'true');
	await expect.element(alpha).toHaveAttribute('aria-expanded', 'true');

	await screen.rerender({ multiple: false });
	await expect.element(alpha).toHaveAttribute('aria-expanded', 'true');
	await expect.element(beta).toHaveAttribute('aria-expanded', 'false');
	await expect.element(alpha).toHaveAttribute('aria-disabled', 'true');
	await expect.element(screen.getByLabelText('Beta')).not.toBeVisible();
	await beta.click();
	await expect.element(beta).toHaveAttribute('aria-expanded', 'true');
	await expect.element(alpha).toHaveAttribute('aria-expanded', 'false');
});
