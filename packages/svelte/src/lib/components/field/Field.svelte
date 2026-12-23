<!--
	@component
	A labelled form control with optional description and validation feedback. It generates the
	control's `id` and the ARIA relationships between control, description and errors, and hands
	them to the `control` snippet; spread them onto the control last so Field owns the final values.

	Validation comes from `field` (a SvelteKit remote form field, or anything with an `issues()`
	reader) or from `issues` (manually managed form data). The two are mutually exclusive and both
	need an `errors` snippet. Its container is always rendered as a polite live region so screen
	readers announce issues that appear after mount; the snippet's content, and the control's
	`aria-errormessage` and `aria-describedby` reference to it, exist only while there are issues.

	The component ships no CSS. A theme styles `[data-ui-field]` and its parts, and the state
	attributes `data-invalid`, `data-required` and `data-disabled`.

	@example
	```svelte
	<Field issues={form?.issues}>
		{#snippet label()}Account name{/snippet}
		{#snippet control(props)}
			<Input name="name" {...props} />
		{/snippet}
		{#snippet errors(issues)}
			{#each issues as issue}<p>{issue.message}</p>{/each}
		{/snippet}
	</Field>
	```
-->
<script lang="ts" generics="Issue = import('./types.js').FieldIssue">
	import { fieldWiring } from '@tosic/uikit-core/markup';
	import type { FieldProps } from './types.js';

	const uid = $props.id();

	let {
		label,
		control,
		description,
		field,
		issues,
		errors,
		controlId,
		required = false,
		disabled = false,
		...rest
	}: FieldProps<Issue> = $props();

	const generatedId = `ui-field-${uid}`;
	const currentIssues = $derived(field ? field.issues() : issues);
	const invalid = $derived((currentIssues?.length ?? 0) > 0);
	const wiring = $derived(
		fieldWiring({
			id: generatedId,
			controlId,
			described: Boolean(description),
			invalid,
			required,
			disabled
		})
	);
</script>

<div
	{...rest}
	data-ui-field
	data-invalid={invalid || undefined}
	data-required={required || undefined}
	data-disabled={disabled || undefined}
>
	<label for={wiring.control.id} data-ui-field-label>
		{@render label()}
	</label>

	<div data-ui-field-control>
		{@render control(wiring.control)}
	</div>

	{#if description}
		<div id={wiring.descriptionId} data-ui-field-description>
			{@render description()}
		</div>
	{/if}

	{#if errors}
		<div id={wiring.errorsId} data-ui-field-errors aria-live="polite">
			{#if invalid && currentIssues}
				{@render errors(currentIssues)}
			{/if}
		</div>
	{/if}
</div>
