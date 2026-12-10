<script lang="ts">
	import FileUploader from './FileUploader.svelte';
	import type { FileUploaderProps } from './types.js';

	let props: FileUploaderProps = $props();
</script>

<FileUploader {...props}>
	{#snippet trigger({ props: triggerProps, open })}
		<button {...triggerProps} onclick={open}>Attach</button>
	{/snippet}
	{#snippet hint()}Drop receipts here{/snippet}
	{#snippet item(file, { index, remove, removeLabel })}
		<span>{index + 1}. {file.name}</span>
		<button type="button" data-ui-file-uploader-remove onclick={remove}>{removeLabel}</button>
	{/snippet}
</FileUploader>
