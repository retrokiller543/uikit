import { expectContract } from '@tosic/uikit-contract/testing';
import { expect, test } from 'vitest';
import StepSummary from '../../test/fixtures/StepSummary.astro';
import { expectForwarded } from '../../test/expect.js';
import { render, renderRoot } from '../../test/render.js';
import { texts } from '../../test/text.js';
import { Steps, type StepsItem } from './index.js';

const steps: StepsItem[] = [
	{ id: 'placed', label: 'Placed', status: 'complete' },
	{ id: 'packed', label: 'Packed', description: 'In the warehouse', status: 'current' },
	{ id: 'shipped', label: 'Shipped', description: '', status: 'upcoming' }
];

/** The list and its items. */
async function renderSteps(props: Record<string, unknown> = {}) {
	const list = await renderRoot(Steps, { props: { steps, ...props } });
	const items = [...list.querySelectorAll('[data-ui-steps-item]')];

	return { list, items };
}

const partTexts = (list: Element, part: string) =>
	texts(list.querySelectorAll(`[data-ui-steps-${part}]`));

test('renders an ordered list with the position and status of every step', async () => {
	const { list, items } = await renderSteps();

	expect(list.localName).toBe('ol');
	expect(list.getAttribute('data-orientation')).toBe('horizontal');
	expect(items.map((item) => item.getAttribute('data-status'))).toEqual([
		'complete',
		'current',
		'upcoming'
	]);
	expect(items.map((item) => item.getAttribute('aria-current'))).toEqual([null, 'step', null]);
	expect(items.map((item) => item.getAttribute('aria-posinset'))).toEqual(['1', '2', '3']);
	expect(items.map((item) => item.getAttribute('aria-setsize'))).toEqual(['3', '3', '3']);
	expect(partTexts(list, 'marker')).toEqual(['1', '2', '3']);
	expect(partTexts(list, 'label')).toEqual(['Placed', 'Packed', 'Shipped']);
	expect(partTexts(list, 'description')).toEqual(['In the warehouse']);
	expect(partTexts(list, 'status')).toEqual(['Complete', 'Current', 'Upcoming']);
	expect(list.querySelector('button, a')).toBeNull();
	expectContract(list, 'steps');
});

test('makes the content of a step with an href a link', async () => {
	const { list } = await renderSteps({
		steps: [
			{ ...steps[0], href: '/placed' },
			{ ...steps[1], href: '' }
		]
	});

	const contents = [...list.querySelectorAll('[data-ui-steps-content]')];

	expect(contents.map((content) => content.localName)).toEqual(['a', 'span']);
	expect(contents.map((content) => content.getAttribute('href'))).toEqual(['/placed', null]);
	expect(contents[0].querySelector('[data-ui-steps-label]')?.textContent).toBe('Placed');
	expectContract(list, 'steps');
});

test('takes the orientation and replaces the status texts', async () => {
	const statusLabels = {
		complete: 'Klar',
		current: 'Pågår',
		upcoming: 'Kommande',
		blocked: 'Blockerad',
		invalid: 'Fel',
		optional: 'Valfri'
	};
	const { list } = await renderSteps({ orientation: 'vertical', statusLabels });

	expect(list.getAttribute('data-orientation')).toBe('vertical');
	expect(partTexts(list, 'status')).toEqual(['Klar', 'Pågår', 'Kommande']);
	expectContract(list, 'steps');
});

test('hands the step template its data in place of the label and description', async () => {
	const { list } = await renderSteps({ step: StepSummary });

	expect(partTexts(list, 'content')).toEqual([
		'Placed|0|3|1|Complete',
		'Packed|1|3|2|Current',
		'Shipped|2|3|3|Upcoming'
	]);
	expect(partTexts(list, 'label')).toEqual([]);
	expect(partTexts(list, 'status')).toHaveLength(3);
	expectContract(list, 'steps');
});

test('renders an empty list without steps', async () => {
	const { list, items } = await renderSteps({ steps: [] });

	expect(items).toHaveLength(0);
	expectContract(list, 'steps');
});

test('forwards class and attributes to the root and leaves slot out', async () => {
	await expectForwarded(Steps, { props: { steps } });
});

test.each([
	{ steps: [steps[0], steps[0]], message: 'Steps step id "placed" must be unique.' },
	{
		steps: [{ ...steps[0], id: '' }],
		message: 'Steps step at index 0 must have a non-empty id.'
	},
	{
		steps: [steps[1], { ...steps[2], status: 'current' }],
		message: 'Steps accepts at most one current step; received 2.'
	}
])('throws: $message', async (broken) => {
	await expect(render(Steps, { props: { steps: broken.steps } })).rejects.toThrow(broken.message);
});
