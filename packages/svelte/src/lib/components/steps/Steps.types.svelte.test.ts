import { expect, expectTypeOf, test } from 'vitest';
import type { ComponentProps, Snippet } from 'svelte';
import Steps from './Steps.svelte';
import type { StepsItem, StepsItemState, StepsProps, StepsStatusLabels } from './types.js';

type Item = StepsItem & { eta: string };

const step = null as unknown as Snippet<[Item, StepsItemState]>;
const children = null as unknown as Snippet;

test('keeps extra item members through the step snippet and accepts native list attributes', () => {
	expectTypeOf<ComponentProps<typeof Steps<Item>>>().toEqualTypeOf<StepsProps<Item>>();
	expectTypeOf({
		steps: [{ id: 'review', label: 'Review', status: 'current', eta: 'today' }] as Item[],
		step,
		statusLabels: {
			complete: 'Done',
			current: 'Active',
			upcoming: 'Next',
			blocked: 'Waiting',
			invalid: 'Invalid',
			optional: 'Optional'
		} satisfies StepsStatusLabels,
		orientation: 'vertical' as const,
		onselect: (id: string) => void id,
		'aria-label': 'Account setup',
		start: 2
	}).toMatchTypeOf<StepsProps<Item>>();
	expect(true).toBe(true);
});

test('rejects unknown statuses, partial status labels, wrong snippets and children', () => {
	const wrongStep = null as unknown as Snippet<[string, StepsItemState]>;

	expectTypeOf({
		steps: [{ id: 'review', label: 'Review', status: 'active' }]
	}).not.toMatchTypeOf<StepsProps>();
	expectTypeOf({ steps: [] as StepsItem[], step: wrongStep }).not.toMatchTypeOf<StepsProps>();
	expectTypeOf({
		steps: [] as StepsItem[],
		statusLabels: { complete: 'Done' }
	}).not.toMatchTypeOf<StepsProps>();
	expectTypeOf({ steps: [] as StepsItem[], children }).not.toMatchTypeOf<StepsProps>();
	expect(true).toBe(true);
});
