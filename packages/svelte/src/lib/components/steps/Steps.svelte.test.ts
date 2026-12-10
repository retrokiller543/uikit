import { expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { expectContract } from '../../test/contract.js';
import Steps from './Steps.svelte';
import StepsTestHost from './StepsTestHost.svelte';
import type { StepsItem, StepsStatus } from './types.js';
import { validateSteps } from './validate.js';

const statuses: readonly StepsStatus[] = [
	'complete',
	'current',
	'upcoming',
	'blocked',
	'invalid',
	'optional'
];
const steps: readonly StepsItem[] = statuses.map((status) => ({
	id: status,
	label: `${status} step`,
	description: `${status} description`,
	status
}));
const ignore = ['data-testid', 'data-index', 'data-count', 'data-number', 'data-status-label'];

test('renders an ordered list with positions, statuses and its contract', async () => {
	const screen = await render(Steps, {
		steps,
		'aria-label': 'Import progress',
		class: 'custom-steps'
	});
	const list = screen.getByRole('list', { name: 'Import progress' });
	const items = screen.getByRole('listitem').all();

	expect(list.element().tagName).toBe('OL');
	await expect.element(list).toHaveClass('custom-steps', { exact: true });
	await expect.element(list).toHaveAttribute('data-orientation', 'horizontal');
	expect(items).toHaveLength(statuses.length);
	for (const [index, status] of statuses.entries()) {
		const item = items[index]!.element();

		expect(item).toHaveAttribute('data-status', status);
		expect(item).toHaveAttribute('aria-posinset', String(index + 1));
		expect(item).toHaveAttribute('aria-setsize', String(statuses.length));
		expect(item.querySelector('[data-ui-steps-marker]')).toHaveAttribute('aria-hidden', 'true');
		expect(item.querySelector('[data-ui-steps-marker]')).toHaveTextContent(String(index + 1));
		expect(item.querySelector('[data-ui-steps-label]')).toHaveTextContent(`${status} step`);
		expect(item.querySelector('[data-ui-steps-description]')).toHaveTextContent(
			`${status} description`
		);
	}
	expectContract(list.element(), 'steps');
});

test('marks only the current step and shows every status as text', async () => {
	const screen = await render(Steps, { steps, 'aria-label': 'Import progress' });
	const items = screen.getByRole('listitem').all();

	for (const [index, status] of statuses.entries()) {
		const item = items[index]!.element();

		if (status === 'current') expect(item).toHaveAttribute('aria-current', 'step');
		else expect(item).not.toHaveAttribute('aria-current');
		expect(item.querySelector('[data-ui-steps-status]')).toHaveTextContent(
			status[0]!.toUpperCase() + status.slice(1)
		);
	}
});

test('renders the step snippet with its state and localized labels, keyed by id', async () => {
	const screen = await render(StepsTestHost);
	const list = screen.getByRole('list', { name: 'Account setup' });
	const review = screen.getByTestId('custom-review');
	const details = screen.getByTestId('custom-details').element().closest('li');

	await expect.element(list).toHaveAttribute('data-orientation', 'vertical');
	await expect.element(review).toHaveAttribute('data-index', '1');
	await expect.element(review).toHaveAttribute('data-count', '3');
	await expect.element(review).toHaveAttribute('data-number', '2');
	await expect.element(review).toHaveAttribute('data-status-label', 'Pågår');
	expect(review.element().closest('li')).toHaveAttribute('aria-current', 'step');
	expect(review.element().closest('li')!.querySelector('[data-ui-steps-status]')).toHaveTextContent(
		'Pågår'
	);
	expectContract(list.element(), 'steps', { ignore });

	await screen.getByRole('button', { name: 'Reverse steps' }).click();

	expect(list.element().lastElementChild).toBe(details);
	await expect.element(screen.getByTestId('custom-details')).toHaveAttribute('data-index', '2');
});

test('renders a selectable step as a button that reports its id', async () => {
	const onselect = vi.fn();
	const screen = await render(StepsTestHost, { onselect });
	const button = screen.getByRole('button', { name: 'Account details' });

	await expect.element(button).toHaveAttribute('type', 'button');
	await expect.element(button).toHaveAttribute('data-ui-steps-content');
	expect(screen.getByTestId('custom-review').element().closest('button')).toBeNull();

	await button.click();

	expect(onselect).toHaveBeenCalledExactlyOnceWith('details');
});

test('rejects blank and duplicate ids, two current steps and selectable steps without onselect', async () => {
	expect(() => validateSteps([{ id: '  ', label: 'Unnamed', status: 'upcoming' }])).toThrow(
		'Steps step at index 0 must have a non-empty id.'
	);
	expect(() =>
		validateSteps([
			{ id: 'details', label: 'Details', status: 'complete' },
			{ id: 'details', label: 'Review', status: 'current' }
		])
	).toThrow('Steps step id "details" must be unique.');
	expect(() =>
		validateSteps([
			{ id: 'details', label: 'Details', status: 'current' },
			{ id: 'review', label: 'Review', status: 'current' }
		])
	).toThrow('Steps accepts at most one current step; received 2.');
	await expect(
		render(Steps, { steps: [{ id: 'a', label: 'A', status: 'complete', selectable: true }] })
	).rejects.toThrow('Steps needs onselect when a step is selectable.');
});
