<!--
	@component
	A native `<textarea>` that keeps every attribute, handler, attachment and the browser's form
	submission, and adds `bind:value`. Inside a Field, spread the `control` props last.

	The component ships no CSS. A theme styles `[data-ui-textarea]`.

	@example
	```svelte
	<Textarea name="notes" rows={4} bind:value={notes} />
	```
-->
<script lang="ts">
	import type { TextareaProps } from './types.js';

	let { value = $bindable(), ...rest }: TextareaProps = $props();
</script>

<textarea {...rest} bind:value data-ui-textarea></textarea>
