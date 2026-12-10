<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';
	import { StepFlow, type StepFlowScope, type StepFlowStep } from '@tosic/uikit-svelte/step-flow';

	const { Story } = defineMeta({
		title: 'Components/StepFlow',
		component: StepFlow,
		tags: ['autodocs']
	});

	type Account = { name: string; business: boolean; company: string };
	type Scope = StepFlowScope<Account>;
</script>

<script lang="ts">
	let account = $state<Account>({ name: '', business: false, company: '' });
	let events = $state<string[]>([]);
	let submitted = $state(0);

	const steps: StepFlowStep<Account>[] = [
		{
			id: 'name',
			label: 'Your name',
			description: 'As it appears on your card.',
			content: name,
			validate: (state) =>
				state.name.trim().toLowerCase() === 'taken'
					? { message: 'That name is taken.', focusId: 'story-name' }
					: true
		},
		{
			id: 'company',
			label: 'Company',
			content: company,
			when: (state) => state.business,
			// Simulates a server check.
			validate: (state) =>
				new Promise((resolve) =>
					setTimeout(() => resolve(state.company ? true : { message: 'Enter a company.' }), 800)
				)
		},
		{ id: 'review', label: 'Review', content: review }
	];

	function complete(): Promise<void> {
		return new Promise((resolve) => setTimeout(resolve, 800));
	}
</script>

{#snippet name(scope: Scope)}
	<label>
		Name (try “taken”)
		<input
			id="story-name"
			required
			value={scope.state.name}
			oninput={(event) => scope.setState({ ...scope.state, name: event.currentTarget.value })}
		/>
	</label>
	<label>
		<input
			type="checkbox"
			checked={scope.state.business}
			onchange={(event) =>
				scope.setState({ ...scope.state, business: event.currentTarget.checked })}
		/>
		Business account
	</label>
{/snippet}

{#snippet company(scope: Scope)}
	<label>
		Company
		<input
			value={scope.state.company}
			oninput={(event) => scope.setState({ ...scope.state, company: event.currentTarget.value })}
		/>
	</label>
{/snippet}

{#snippet review(scope: Scope)}
	<p>
		{scope.state.name}{scope.state.business ? `, ${scope.state.company}` : ''}. Finish to create the
		account.
	</p>
{/snippet}

<Story name="Default" asChild>
	<div class="frame">
		<StepFlow
			items={steps}
			bind:state={account}
			aria-label="Create account"
			oncomplete={complete}
			onstepchange={({ current, source }) => (events = [`${source}: ${current}`, ...events])}
		/>
		<p>events: {events.join(', ') || 'none'}</p>
	</div>
</Story>

<Story name="Custom actions and progress items" asChild>
	<div class="frame">
		<form
			onsubmit={(event) => {
				event.preventDefault();
				submitted += 1;
			}}
		>
			<StepFlow items={steps} aria-label="Create account, custom" oncomplete={complete}>
				{#snippet item(step, scope)}
					{step.label}{scope.current === step.id ? ' (here)' : ''}
				{/snippet}
				{#snippet actions(scope)}
					<button type="button" disabled={!scope.canPrevious} onclick={scope.previous}>
						Previous
					</button>
					<button type="submit" disabled={!scope.canNext} onclick={() => void scope.next()}>
						{scope.pending ? 'Checking…' : 'Next'}
					</button>
				{/snippet}
			</StepFlow>
		</form>
		<p>form submits: {submitted}</p>
	</div>
</Story>

<Story name="Localized" asChild>
	<div class="frame">
		<StepFlow
			items={steps}
			aria-label="Skapa konto"
			labels={{
				back: 'Tillbaka',
				continue: 'Fortsätt',
				finish: 'Klar',
				pending: 'Arbetar…',
				completed: 'Klart',
				progress: 'Förlopp',
				stepCount: (index, count) => `Steg ${index + 1} av ${count}`,
				status: {
					complete: 'Klar',
					current: 'Pågår',
					upcoming: 'Kommande',
					blocked: 'Blockerad',
					invalid: 'Ogiltig',
					optional: 'Valfri'
				}
			}}
		/>
	</div>
</Story>

<style>
	.frame {
		display: grid;
		gap: var(--space-4);
		width: min(640px, 90vw);
	}

	label {
		display: grid;
		gap: var(--space-1);
	}

	label:has(input[type='checkbox']) {
		display: flex;
		align-items: center;
		gap: var(--space-2);
	}

	p {
		margin: 0;
	}
</style>
