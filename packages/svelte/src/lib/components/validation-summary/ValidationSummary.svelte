<!--
	@component
	Summarizes a form's validation problems in a focusable alert and links each one to its field. Use
	it next to a Field's inline errors, not instead of them. It renders nothing for an empty
	`issues` list, never moves focus when issues change, and is announced when it appears because
	an inserted `role="alert"` is spoken. After a failed submit the form may call
	`navigator.focusSummary()`.

	The alert is assertive and atomic, so every change to `issues` while it is shown is read out
	again in full. Change `issues` on submit, not on every keystroke. The list updates in place, so
	rebuilding equal issue objects does not re-insert the items. Moving focus to the summary reads
	it too: either let the insertion announce it or call `focusSummary()`, not both.

	Pass `createErrorNavigator()` as `navigator` to scroll to a target and focus its control. Without
	one, links keep native fragment navigation. A `targetId` may name a control, a label or a Field;
	hidden tabs, dialogs and wizard steps are not revealed. `onnavigate` reports every activation.

	The `issue` snippet customizes the content of each link only, so it must not contain interactive
	content. `class` and other attributes go to the root `<section>`.

	@example
	```svelte
	<script lang="ts">
		const navigator = createErrorNavigator();
	</script>

	<ValidationSummary {navigator} issues={[{ targetId: 'name', label: 'Name', message: 'Enter a name.' }]} />
	```
-->
<script lang="ts">
	import type { ValidationSummaryIssue, ValidationSummaryProps } from './types.js';

	const uid = $props.id();

	let {
		issues,
		issue: issueContent,
		title,
		context = 'Review the fields below and correct the highlighted issues.',
		headingLevel = 2,
		navigator,
		onnavigate,
		...rest
	}: ValidationSummaryProps = $props();

	const headingId = `${uid}-heading`;
	const contextId = `${uid}-context`;
	const fallback = $derived(
		issues.length === 1 ? 'There is 1 problem' : `There are ${issues.length} problems`
	);

	function activate(
		issue: ValidationSummaryIssue,
		event: MouseEvent & { currentTarget: HTMLAnchorElement }
	): void {
		const successful = navigator ? navigator.navigate(issue.targetId) : undefined;

		if (navigator) event.preventDefault();
		onnavigate?.({
			issue,
			targetId: issue.targetId,
			currentTarget: event.currentTarget,
			originalEvent: event,
			successful
		});
	}
</script>

{#if issues.length > 0}
	<section
		{...rest}
		role="alert"
		aria-labelledby={headingId}
		aria-describedby={contextId}
		tabindex="-1"
		data-ui-validation-summary
		data-issue-count={issues.length}
		{@attach navigator?.summary}
	>
		<svelte:element this={`h${headingLevel}`} id={headingId} data-ui-validation-summary-title>
			{#if title === undefined}{fallback}{:else if typeof title === 'string'}{title}{:else}{@render title()}{/if}
		</svelte:element>
		<p id={contextId} data-ui-validation-summary-context>{context}</p>
		<ul data-ui-validation-summary-issues>
			{#each issues as issue}
				<li data-ui-validation-summary-issue>
					<a
						href={`#${encodeURIComponent(issue.targetId)}`}
						onclick={(event) => activate(issue, event)}
						data-ui-validation-summary-link
					>
						{#if issueContent}
							{@render issueContent(issue)}
						{:else}
							{#if issue.label}<span data-ui-validation-summary-label>{issue.label}:</span>{/if}
							{issue.message}
						{/if}
					</a>
				</li>
			{/each}
		</ul>
	</section>
{/if}
