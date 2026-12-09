<!--
	@component
	A loading indicator. Without `label` it is decorative and hidden from assistive technology.
	With `label` the root becomes one `status` region and the label is visually hidden text; do not
	wrap it in another live region.

	`role` and the ARIA naming and live attributes belong to the component. Other attributes, events,
	attachments and `class` go to the root. The ring, its size and the rotation (including the
	reduced-motion fallback) belong to the theme, which styles `[data-ui-spinner-indicator]`.

	@example
	```svelte
	<Spinner />
	<Spinner label="Saving transaction" />
	```
-->
<script lang="ts">
	import './spinner.css';
	import type { SpinnerProps } from './types.js';

	let { label, ...rest }: SpinnerProps = $props();

	const labelled = $derived(label !== undefined);
</script>

<span
	{...rest}
	role={labelled ? 'status' : undefined}
	aria-hidden={labelled ? undefined : 'true'}
	aria-label={undefined}
	aria-labelledby={undefined}
	aria-live={undefined}
	aria-atomic={undefined}
	data-ui-spinner
	data-state={labelled ? 'labelled' : 'decorative'}
>
	<span data-ui-spinner-indicator aria-hidden="true"></span>
	{#if labelled}<span data-ui-spinner-label>{label}</span>{/if}
</span>
