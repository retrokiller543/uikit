<script lang="ts">
	import { untrack } from 'svelte';
	import { createErrorNavigator } from '../../attachments/index.js';
	import ValidationSummary from './ValidationSummary.svelte';
	import type { ValidationSummaryIssue, ValidationSummaryNavigateEvent } from './types.js';

	type Props = {
		initialIssues?: readonly ValidationSummaryIssue[];
		onnavigate?: (event: ValidationSummaryNavigateEvent) => void;
		withNavigator?: boolean;
		custom?: boolean;
	};

	let { initialIssues = [], onnavigate, withNavigator = true, custom = false }: Props = $props();
	let issues = $state.raw<readonly ValidationSummaryIssue[]>(untrack(() => initialIssues));

	const navigator = createErrorNavigator();

	function showIssues(): void {
		issues = [
			{ targetId: 'account-name', label: 'Account name', message: 'Enter an account name.' }
		];
	}
</script>

<button type="button" onclick={showIssues}>Show issues</button>
<button type="button" onclick={() => (issues = [])}>Clear issues</button>
<button type="button" onclick={() => navigator.focusSummary()}>Focus summary</button>

{#if custom}
	<ValidationSummary {issues} navigator={withNavigator ? navigator : undefined} {onnavigate}>
		{#snippet issue(item)}<strong>{item.targetId}</strong> needs attention{/snippet}
	</ValidationSummary>
{:else}
	<ValidationSummary
		{issues}
		navigator={withNavigator ? navigator : undefined}
		{onnavigate}
		class="consumer-summary"
	/>
{/if}
<label for="account-name">Account name</label>
<input id="account-name" />
<button type="button">Outside target</button>
