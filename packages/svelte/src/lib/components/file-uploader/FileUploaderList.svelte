<script lang="ts">
	import { tick, type Snippet } from 'svelte';
	import { scrollRegion } from '../../utils/scroll-region.svelte.js';
	import { formatBytes } from './format.js';
	import type { FileUploaderItemState, FileUploaderLabels } from './types.js';

	type Props = {
		files: readonly File[];
		labels: FileUploaderLabels;
		item?: Snippet<[File, FileUploaderItemState]>;
		onremove: (file: File) => void;
	};

	let { files, labels, item, onremove }: Props = $props();
	let list = $state<HTMLUListElement>();
	const total = $derived(files.reduce((sum, file) => sum + file.size, 0));

	/** Removes a file, then focuses the remove button now at its index, the last one, or the list. */
	async function remove(file: File): Promise<void> {
		const index = files.indexOf(file);

		onremove(file);
		await tick();

		const rows = Array.from(list?.children ?? []);
		const row = rows[Math.min(index, rows.length - 1)];
		const button =
			row?.querySelector<HTMLElement>('[data-ui-file-uploader-remove]') ??
			row?.querySelector<HTMLElement>('button');

		(button ?? list)?.focus();
	}
</script>

<div data-ui-file-uploader-viewport {@attach scrollRegion(labels.list)}>
	<ul bind:this={list} aria-label={labels.list} tabindex="-1" data-ui-file-uploader-list>
		{#each files as file, index (file)}
			{@const removeLabel = labels.remove(file.name)}
			<li data-ui-file-uploader-item>
				{#if item}
					{@render item(file, { index, remove: () => remove(file), removeLabel })}
				{:else}
					<span data-ui-file-uploader-name>{file.name}</span>
					<span data-ui-file-uploader-size>{formatBytes(file.size)}</span>
					<button type="button" data-ui-file-uploader-remove onclick={() => remove(file)}>
						{removeLabel}
					</button>
				{/if}
			</li>
		{/each}
	</ul>
</div>
{#if files.length > 0}
	<output data-ui-file-uploader-summary>{labels.summary(files.length, total)}</output>
{/if}
