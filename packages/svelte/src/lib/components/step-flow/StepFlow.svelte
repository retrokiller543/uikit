<!--
	@component
	A linear flow of steps, one panel at a time, such as a sign-up or checkout wizard. Give `items`
	(`{ id, label, description?, content, when?, validate? }`) and an accessible name, `aria-label`
	or `aria-labelledby`; the root is a `role="group"`. Each step's `content` snippet receives the
	scope: `state` and `setState`, `current`, `steps`, `next()`, `previous()`, `goTo(id)`,
	`canPrevious`, `canNext`, `pending`, `completed` and `error`.

	`state` is the flow's data: `when(state)` decides whether a step belongs to the flow, and
	`validate(state)` checks it. Bind `state` to see what `scope.setState` writes. Ids must be
	non-empty and unique, and `initialStep` must name a step; StepFlow throws otherwise.

	Navigation is linear. `next()` first runs the browser's constraint validation on the active
	panel's `input`, `select` and `textarea` (not those of a nested StepFlow) and reports the first
	invalid one, then the step's `validate`, which returns `true` or `{ message, focusId? }`, or a
	promise of either. A valid step moves to the next eligible one; on the last, `oncomplete` runs.
	A throwing validator or completion shows the matching `labels` text and the user can retry.
	`previous()` and `goTo(id)` do not validate, and `goTo` reaches only earlier eligible steps. Only
	one validation or completion runs at a time: meanwhile the root is `aria-busy` and the next button
	`loading`. A change to the state (deep changes too), the steps or the current step makes a running
	result stale, so it is discarded, and clears the error and the completion. When the current step
	stops being eligible, the first eligible step takes over and `onstepchange` reports
	`'eligibility'`. With no eligible step the flow shows `labels.empty`.

	After a navigation focus moves to the new panel, a `<section tabindex="-1">` named by its
	heading. After an error it moves to the `focusId` element when that sits in the active panel
	and takes focus, otherwise to the error part, which the panel's `aria-describedby` references.
	When the step holding focus disappears, focus moves to the panel that replaces it. A polite
	status after the root announces `labels.pending` and `labels.completed`.

	The progress is a `<nav>` named `labels.progress` around a Steps list of the eligible steps; the
	earlier ones are buttons that call `goTo`. The `item` snippet replaces a step's text there, and
	`actions` replaces the back and next buttons, which are kit Buttons. StepFlow renders no
	`<form>` and its buttons are `type="button"`: to advance on submit, call `scope.next()` from your
	form's submit handler.

	The component ships structural CSS for the hidden status only. A theme styles
	`[data-ui-step-flow]` (with `data-pending` and `data-completed`), its `progress`, `panel`,
	`count`, `heading`, `description`, `content`, `error`, `empty` and `actions` parts, the Steps
	list inside the progress, and the Buttons inside the actions.

	@example
	```svelte
	<script lang="ts">
		import { StepFlow, type StepFlowScope, type StepFlowStep } from '@tosic/uikit-svelte/step-flow';

		type Account = { name: string; business: boolean };
		let account = $state<Account>({ name: '', business: false });
		const steps: StepFlowStep<Account>[] = [
			{ id: 'name', label: 'Your name', content: name },
			{ id: 'company', label: 'Company', content: company, when: (state) => state.business },
			{ id: 'review', label: 'Review', content: review }
		];
	</script>

	{#snippet name(scope: StepFlowScope<Account>)}
		<label>
			Name
			<input
				required
				value={scope.state.name}
				oninput={(event) => scope.setState({ ...scope.state, name: event.currentTarget.value })}
			/>
		</label>
	{/snippet}
	{#snippet company()}<p>Company details</p>{/snippet}
	{#snippet review(scope: StepFlowScope<Account>)}<p>Ready, {scope.state.name}.</p>{/snippet}

	<StepFlow items={steps} bind:state={account} aria-label="Create account" />
	```
-->
<script lang="ts" generics="State extends object, Id extends string = string">
	import { tick, untrack } from 'svelte';
	import { announcementAttributes } from '../../utils/feedback.js';
	import Button from '../button/Button.svelte';
	import Steps from '../steps/Steps.svelte';
	import type { StepsStatus } from '../steps/types.js';
	import { defaultStatusLabels } from '../steps/validate.js';
	import { StepFlowModel } from './step-flow-model.svelte.js';
	import './step-flow.css';
	import type {
		StepFlowError,
		StepFlowLabels,
		StepFlowProps,
		StepFlowScope,
		StepFlowStep
	} from './types.js';

	type ProgressStep = {
		id: Id;
		label: string;
		status: StepsStatus;
		selectable: boolean;
		step: StepFlowStep<State, Id>;
	};

	const defaults: StepFlowLabels = {
		back: 'Back',
		continue: 'Continue',
		finish: 'Finish',
		pending: 'Working…',
		completed: 'Completed',
		progress: 'Progress',
		empty: 'No steps are available.',
		validationError: 'Unable to validate this step.',
		completionError: 'Unable to complete.',
		status: defaultStatusLabels,
		stepCount: (index, count) => `Step ${index + 1} of ${count}`
	};
	const uid = $props.id();

	let {
		items,
		item,
		actions,
		state: flowState = $bindable({} as State),
		initialStep,
		labels,
		onstepchange,
		oncomplete,
		...rest
	}: StepFlowProps<State, Id> = $props();

	const text = $derived({ ...defaults, ...labels });
	const id = `ui-step-flow-${uid}`;
	let root = $state<HTMLElement>();
	let panel: HTMLElement | undefined;
	let errorElement = $state<HTMLElement>();
	let emptyElement = $state<HTMLElement>();

	const model = new StepFlowModel<State, Id>({
		steps: () => items,
		state: () => flowState,
		initialStep: untrack(() => initialStep),
		messages: () => text,
		validateNative,
		focusStep: () => panel?.focus(),
		focusError,
		onstepchange: (event) => onstepchange?.(event),
		oncomplete: (value) => oncomplete?.(value)
	});

	const scope: StepFlowScope<State, Id> = {
		get state() {
			return flowState;
		},
		setState(next) {
			flowState = typeof next === 'function' ? next(flowState) : next;
		},
		get current() {
			return model.current;
		},
		get steps() {
			return model.info;
		},
		// Waiting a tick lets a `setState` in the same handler reach the panel before validation.
		async next() {
			await tick();
			return model.next();
		},
		async previous() {
			await tick();
			return model.previous();
		},
		async goTo(step) {
			await tick();
			return model.goTo(step);
		},
		get canPrevious() {
			return model.canPrevious;
		},
		get canNext() {
			return model.canNext;
		},
		get pending() {
			return model.pending;
		},
		get completed() {
			return model.completed;
		},
		get error() {
			return model.error;
		}
	};

	const current = $derived(model.eligible[model.index]);
	const progress = $derived(
		model.eligible.map((step, index): ProgressStep => ({
			id: step.id,
			label: step.label,
			status: index < model.index ? 'complete' : index === model.index ? 'current' : 'upcoming',
			selectable: index < model.index,
			step
		}))
	);
	const key = $derived(current ? encodeURIComponent(current.id) : '');
	const describedBy = $derived(
		[
			current?.description ? `${id}-description-${key}` : undefined,
			model.error ? `${id}-error` : undefined
		]
			.filter(Boolean)
			.join(' ') || undefined
	);

	$effect.pre(() => void model.settle());
	$effect(() => () => model.destroy());

	function validateNative(): boolean {
		const controls =
			panel?.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>(
				'input, select, textarea'
			) ?? [];

		for (const control of controls) {
			if (control.closest('[data-ui-step-flow]') !== root) continue;
			if (!control.checkValidity()) {
				control.reportValidity();
				return false;
			}
		}

		return true;
	}

	function focusError(error: StepFlowError): void {
		const target = error.focusId ? panel?.querySelector(`#${CSS.escape(error.focusId)}`) : null;

		if (target instanceof HTMLElement && target.closest('[data-ui-step-flow]') === root) {
			target.focus();
			if (document.activeElement === target) return;
		}
		errorElement?.focus();
	}

	// Whether focus is inside the active panel, tracked from focus events rather than from removal
	// (Firefox fires none when a focused element is removed). A null `relatedTarget` is ambiguous
	// (removal or focus going nowhere), so only a move to a real element clears the flag.
	let focusInPanel = false;

	function keepFocus(element: HTMLElement): () => void {
		const entered = (event: FocusEvent) => {
			focusInPanel = !!panel?.contains(event.target as Node);
		};
		const left = (event: FocusEvent) => {
			if (event.relatedTarget !== null) focusInPanel = false;
		};

		element.addEventListener('focusin', entered);
		element.addEventListener('focusout', left);

		return () => {
			element.removeEventListener('focusin', entered);
			element.removeEventListener('focusout', left);
		};
	}

	// When the focused step is replaced or disappears, focus fell to the document: hand it to the
	// replacing panel or the empty message. Focus that moved elsewhere is left alone.
	$effect(() => {
		void current?.id;
		if (!focusInPanel) return;

		const active = document.activeElement;

		if (active && active !== document.body) return;
		(panel ?? emptyElement)?.focus();
	});

	// The next step's panel may attach before the last one detaches.
	function attachPanel(element: HTMLElement): () => void {
		panel = element;

		return () => {
			if (panel === element) panel = undefined;
		};
	}
</script>

{#snippet progressItem(entry: ProgressStep)}
	{@render item?.(entry.step, scope)}
{/snippet}

<div
	{...rest}
	role="group"
	aria-busy={model.pending || undefined}
	data-ui-step-flow
	data-pending={model.pending || undefined}
	data-completed={model.completed || undefined}
	bind:this={root}
	{@attach keepFocus}
>
	<nav aria-label={text.progress} data-ui-step-flow-progress>
		<Steps
			steps={progress}
			step={item ? progressItem : undefined}
			statusLabels={text.status}
			onselect={(step) => scope.goTo(step)}
		/>
	</nav>
	{#if current}
		{#key current.id}
			<section
				id="{id}-panel-{key}"
				tabindex="-1"
				aria-labelledby="{id}-heading-{key}"
				aria-describedby={describedBy}
				data-ui-step-flow-panel
				{@attach attachPanel}
			>
				<p data-ui-step-flow-count>{text.stepCount(model.index, model.eligible.length)}</p>
				<h2 id="{id}-heading-{key}" data-ui-step-flow-heading>{current.label}</h2>
				{#if current.description}
					<p id="{id}-description-{key}" data-ui-step-flow-description>{current.description}</p>
				{/if}
				<div data-ui-step-flow-content>{@render current.content(scope)}</div>
			</section>
		{/key}
	{:else}
		<p tabindex="-1" data-ui-step-flow-empty bind:this={emptyElement}>{text.empty}</p>
	{/if}
	{#if model.error}
		<div id="{id}-error" tabindex="-1" data-ui-step-flow-error bind:this={errorElement}>
			{model.error.message}
		</div>
	{/if}
	{#if current}
		<div data-ui-step-flow-actions>
			{#if actions}
				{@render actions(scope)}
			{:else}
				<Button
					label={text.back}
					variant="secondary"
					disabled={!model.canPrevious}
					onclick={scope.previous}
				/>
				<Button
					label={model.isLast ? text.finish : text.continue}
					loading={model.pending}
					disabled={!model.pending && !model.canNext}
					onclick={scope.next}
				/>
			{/if}
		</div>
	{/if}
</div>

<p {...announcementAttributes('polite')} data-ui-step-flow-status>
	{model.pending ? text.pending : model.completed ? text.completed : ''}
</p>
