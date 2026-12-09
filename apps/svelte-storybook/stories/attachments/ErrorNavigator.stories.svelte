<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';

	const { Story } = defineMeta({
		title: 'Attachments/ErrorNavigator',
		tags: ['autodocs'],
		parameters: {
			docs: {
				description: {
					component:
						'`createErrorNavigator()` moves focus for form validation: `focusSummary()` scrolls to and focuses the attached `summary`, and `navigate(id)` focuses the field with that id, or the nearest control inside it. Both return false when the target cannot take focus.'
				}
			}
		}
	});
</script>

<script lang="ts">
	import { createErrorNavigator } from '@tosic/uikit-svelte/attachments';

	const errors = [
		{ id: 'iban', message: 'Enter an IBAN' },
		{ id: 'amount', message: 'Amount must be more than zero' }
	];
	const navigator = createErrorNavigator({ scrollBehavior: 'smooth', scrollBlock: 'center' });

	let submitted = $state(false);

	function submit(event: SubmitEvent) {
		event.preventDefault();
		submitted = true;
		// Wait for the summary to render before moving focus to it.
		queueMicrotask(() => navigator.focusSummary());
	}
</script>

<Story name="Validation summary" asChild>
	<form novalidate onsubmit={submit}>
		{#if submitted}
			<div class="summary" role="alert" tabindex="-1" {@attach navigator.summary}>
				<strong>Fix {errors.length} problems</strong>
				<ul>
					{#each errors as error (error.id)}
						<li>
							<a
								href="#{error.id}"
								onclick={(event) => {
									event.preventDefault();
									navigator.navigate(error.id);
								}}
							>
								{error.message}
							</a>
						</li>
					{/each}
				</ul>
			</div>
		{/if}
		<label>IBAN <input id="iban" aria-invalid={submitted} /></label>
		<label>Amount <input id="amount" type="number" aria-invalid={submitted} /></label>
		<button type="submit">Send payment</button>
	</form>
</Story>

<style>
	form {
		display: grid;
		gap: var(--space-3);
		width: min(24rem, calc(100vw - 3rem));
	}

	.summary {
		padding: var(--space-3) var(--space-4);
		border: 1px solid var(--tone-danger);
		border-radius: var(--radius-md);
		background: var(--tone-danger-surface);
	}

	ul {
		margin: var(--space-2) 0 0;
		padding-left: var(--space-4);
	}

	a {
		color: var(--tone-danger);
	}

	label {
		display: grid;
		gap: var(--space-1);
		font-weight: 500;
	}

	input {
		height: 36px;
		padding: 0 var(--space-3);
		border: 1px solid var(--border-strong);
		border-radius: var(--radius-md);
		background: var(--surface);
		color: var(--text);
		font: inherit;
	}

	input[aria-invalid='true'] {
		border-color: var(--tone-danger);
	}

	button {
		justify-self: start;
	}
</style>
