<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';
	import { Field, Input } from '@tosic/uikit-svelte/field';
	import { ValidationSummary } from '@tosic/uikit-svelte/validation-summary';

	const { Story } = defineMeta({
		title: 'Components/ValidationSummary',
		component: ValidationSummary,
		tags: ['autodocs']
	});
</script>

<script lang="ts">
	import { createErrorNavigator } from '@tosic/uikit-svelte/attachments';

	const navigator = createErrorNavigator({ scrollBehavior: 'smooth' });
	const issues = [
		{ targetId: 'story-name', label: 'Account name', message: 'Enter an account name.' },
		{ targetId: 'story-balance', label: 'Opening balance', message: 'Enter a valid balance.' }
	];

	let submitted = $state(false);
	let navigated = $state<string>();

	function submit(event: SubmitEvent): void {
		event.preventDefault();
		// The first failed submit inserts the alert, which is announced: do not also focus it, or it is
		// read twice. A later failed submit changes nothing in the DOM, so focus the summary then.
		if (submitted) navigator.focusSummary();
		else submitted = true;
	}
</script>

<Story name="Form with navigation" asChild>
	<form class="column" onsubmit={submit} novalidate>
		{#if submitted}
			<ValidationSummary
				{issues}
				{navigator}
				onnavigate={({ targetId }) => (navigated = targetId)}
			/>
		{/if}
		<Field controlId="story-name" issues={submitted ? [issues[0]] : []}>
			{#snippet label()}Account name{/snippet}
			{#snippet control(props)}<Input name="name" {...props} />{/snippet}
			{#snippet errors(list)}{#each list as issue (issue.message)}<p>
						{issue.message}
					</p>{/each}{/snippet}
		</Field>
		<Field controlId="story-balance" issues={submitted ? [issues[1]] : []}>
			{#snippet label()}Opening balance{/snippet}
			{#snippet control(props)}<Input name="balance" {...props} />{/snippet}
			{#snippet errors(list)}{#each list as issue (issue.message)}<p>
						{issue.message}
					</p>{/each}{/snippet}
		</Field>
		<button type="submit">Save account</button>
		<p>last target: {navigated ?? 'none'}</p>
	</form>
</Story>

<Story name="Custom issue content" asChild>
	<ValidationSummary
		{issues}
		title="Check your answers"
		context="Two answers need a change."
		headingLevel={3}
	>
		{#snippet issue(item)}<em>{item.label}</em>: {item.message}{/snippet}
	</ValidationSummary>
</Story>

<style>
	.column {
		display: grid;
		gap: var(--space-3);
		width: min(26rem, calc(100vw - 3rem));
	}

	p {
		margin: 0;
	}
</style>
