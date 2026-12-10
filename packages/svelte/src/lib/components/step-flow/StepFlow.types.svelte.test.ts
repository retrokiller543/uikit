import { expect, expectTypeOf, test } from 'vitest';
import type { ComponentProps, Snippet } from 'svelte';
import StepFlow from './StepFlow.svelte';
import type { StepFlowProps, StepFlowScope, StepFlowStep, StepFlowValidation } from './types.js';

type State = { name: string; advanced: boolean };
type Id = 'account' | 'review';

const content = null as unknown as Snippet<[StepFlowScope<State, Id>]>;
const item = null as unknown as Snippet<[StepFlowStep<State, Id>, StepFlowScope<State, Id>]>;
const children = null as unknown as Snippet;
const steps = [
	{ id: 'account', label: 'Account', content, when: (state: State) => state.advanced },
	{ id: 'review', label: 'Review', content }
] as const;

test('keeps the state and step ids through items, snippets and callbacks', () => {
	expectTypeOf<ComponentProps<typeof StepFlow<State, Id>>>().toEqualTypeOf<
		StepFlowProps<State, Id>
	>();
	expectTypeOf(steps).toMatchTypeOf<readonly StepFlowStep<State, Id>[]>();
	expectTypeOf({
		state: { name: '', advanced: false },
		items: steps,
		item,
		initialStep: 'review' as const,
		onstepchange: (event: { current: Id | undefined }) => void event,
		'aria-label': 'Setup'
	}).toMatchTypeOf<StepFlowProps<State, Id>>();
	expectTypeOf<StepFlowValidation>().toEqualTypeOf<true | { message: string; focusId?: string }>();
	expect(true).toBe(true);
});

test('requires one accessible name and rejects children, wrong snippets and false', () => {
	const wrongContent = null as unknown as Snippet<[StepFlowScope<{ other: true }, Id>]>;
	const bareFalse = false;

	expectTypeOf({ items: steps }).not.toMatchTypeOf<StepFlowProps<State, Id>>();
	expectTypeOf({
		items: steps,
		'aria-label': 'Setup',
		'aria-labelledby': 'title'
	}).not.toMatchTypeOf<StepFlowProps<State, Id>>();
	expectTypeOf({ items: steps, children, 'aria-label': 'Setup' }).not.toMatchTypeOf<
		StepFlowProps<State, Id>
	>();
	expectTypeOf({ id: 'account', label: 'Account', content: wrongContent }).not.toMatchTypeOf<
		StepFlowStep<State, Id>
	>();
	expectTypeOf({ items: steps, initialStep: 'other', 'aria-label': 'Setup' }).not.toMatchTypeOf<
		StepFlowProps<State, Id>
	>();
	expectTypeOf(bareFalse).not.toMatchTypeOf<StepFlowValidation>();
	expect(true).toBe(true);
});
