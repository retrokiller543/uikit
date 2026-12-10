<script lang="ts">
	import { untrack } from 'svelte';
	import StepFlow from './StepFlow.svelte';
	import type {
		StepFlowChangeEvent,
		StepFlowLabels,
		StepFlowScope,
		StepFlowStep,
		StepFlowValidation
	} from './types.js';

	type State = { name: string; extra: boolean; profile: { nickname: string } };
	type Scope = StepFlowScope<State>;
	type Props = {
		validate?: (state: Readonly<State>) => StepFlowValidation | Promise<StepFlowValidation>;
		oncomplete?: (state: Readonly<State>) => void | Promise<void>;
		onstepchange?: (event: StepFlowChangeEvent) => void;
		labels?: Partial<StepFlowLabels>;
		customItem?: boolean;
		customActions?: boolean;
		extra?: boolean;
		hideAll?: boolean;
	};

	let {
		validate = () => true,
		oncomplete,
		onstepchange,
		labels,
		customItem = false,
		customActions = false,
		extra = false,
		hideAll = false
	}: Props = $props();
	let flowState = $state<State>({
		name: '',
		extra: untrack(() => extra),
		profile: { nickname: '' }
	});
	let hidden = $state(untrack(() => hideAll));
	let mounted = $state(true);
	let submissions = $state(0);

	const items: StepFlowStep<State>[] = [
		{
			id: 'account details',
			label: 'Account',
			description: 'Who you are',
			content: account,
			when: () => !hidden,
			validate: (state) => validate(state)
		},
		{ id: 'extra', label: 'Extra', content: extraStep, when: (state) => !hidden && state.extra },
		{ id: 'review', label: 'Review', content: review, when: () => !hidden }
	];
</script>

{#snippet account(scope: Scope)}
	<input
		id="account-name"
		aria-label="Name"
		required
		value={scope.state.name}
		oninput={(event) => scope.setState({ ...scope.state, name: event.currentTarget.value })}
	/>
	<div id="plain">Plain text</div>
{/snippet}

{#snippet extraStep(scope: Scope)}
	<input
		aria-label="Extra input"
		oninput={() => scope.setState({ ...scope.state, extra: false })}
	/>
{/snippet}

{#snippet review(scope: Scope)}<p>Review body {scope.state.name}</p>{/snippet}

{#snippet item(step: StepFlowStep<State>, scope: Scope)}
	<span data-testid="item-{step.id}">{step.label} ({scope.current})</span>
{/snippet}

{#snippet actions(scope: Scope)}
	<button
		type="button"
		onclick={async () => {
			scope.setState({ ...scope.state, name: 'Same event' });
			await scope.next();
		}}
	>
		Fill and continue
	</button>
	<button type="button" disabled={!scope.canPrevious} onclick={scope.previous}>Custom back</button>
{/snippet}

<form
	onsubmit={(event) => {
		event.preventDefault();
		submissions += 1;
	}}
>
	{#if mounted}
		<StepFlow
			bind:state={flowState}
			{items}
			{oncomplete}
			{onstepchange}
			{labels}
			item={customItem ? item : undefined}
			actions={customActions ? actions : undefined}
			aria-label="Setup"
			class="custom-flow"
			data-testid="flow"
		/>
	{/if}
</form>

<button type="button" onclick={() => (flowState.profile.nickname += 'x')}>
	Mutate nested state
</button>
<button type="button" onclick={() => (flowState = { ...flowState, extra: false })}>
	Hide extra
</button>
<button type="button" onclick={() => (hidden = !hidden)}>Toggle all</button>
<button type="button" onclick={() => (mounted = false)}>Unmount</button>
<button type="button" id="outside">Outside</button>
<p data-testid="name">{flowState.name}</p>
<p data-testid="submissions">{submissions}</p>
