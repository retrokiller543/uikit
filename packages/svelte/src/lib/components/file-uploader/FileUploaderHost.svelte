<script lang="ts">
	import FileUploader from './FileUploader.svelte';
	import type { FileUploaderProps } from './types.js';

	let { preventReset = false, ...props }: FileUploaderProps & { preventReset?: boolean } = $props();
	let files = $state<readonly File[]>([]);
	let uploader = $state<FileUploader>();
	let changes = $state(0);
</script>

<form id="uploads" onreset={(event) => preventReset && event.preventDefault()}>
	<FileUploader
		bind:this={uploader}
		bind:files
		name="files"
		multiple
		{...props}
		onfileschange={(change) => {
			changes += 1;
			props.onfileschange?.(change);
		}}
	/>
	<output data-testid="count">{files.length}:{changes}</output>
	<button type="button" onclick={() => uploader?.clear()}>Clear files</button>
	<button type="button" onclick={() => uploader?.clear({ focus: false })}>Clear quietly</button>
	<button type="button" onclick={() => (files = [])}>Clear externally</button>
	<button
		type="button"
		onclick={() => (files = [new File(['a'], 'external.csv', { type: 'text/csv' })])}
	>
		Set externally
	</button>
	<button type="reset">Reset form</button>
</form>
