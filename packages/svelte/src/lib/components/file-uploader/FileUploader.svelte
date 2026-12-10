<!--
	@component
	Picks files from a chooser or a drop and lists them, with one hidden native `<input type="file">`
	as the form's truth. Picked and dropped files take the same path: they are checked against the
	policy (`fileTypes` or `accept`, `maxFileSize`, `multiple` and `maxFiles`, then `validateFile`),
	the accepted ones replace the selection and are written back to the input, so a form submits only
	those, and the rejected ones are listed with their reasons. Where the browser cannot rewrite the
	input's files, the input is cleared instead.

	The trigger is the one focusable control; the `id` and `aria-*` of a Field reach it, so a Field
	label opens the chooser. `required` goes to the hidden input, which the form validates. `drop` makes the whole root a drop target and sets
	`data-dragging` while files are over it. The list names each file, shows its size and a remove
	button, and a summary gives the count and total size. After a remove, focus moves to the remove
	button now at that index, then the last one, then the list. While the list overflows it becomes a
	focusable labelled region, so it can be scrolled by keyboard. A polite status says how many files
	were accepted and rejected.

	`bind:files` follows the selection; changing it from outside updates the input and is not
	revalidated. `onfileschange` reports changes the user makes, with a `source` of `pick`, `drop`,
	`remove`, `clear` or `reset`. A form reset restores the files the input holds, so a prevented reset
	keeps them. Call `clear()` on the component to empty it, with focus on the trigger unless
	`focus: false`. Policy errors (a malformed MIME pattern, an async `validateFile`) throw.

	Every string comes from `labels`. The component ships only structural CSS; a theme styles
	`[data-ui-file-uploader]` with `data-dragging`, `data-disabled` and `data-empty`, and its parts.

	@example
	```svelte
	<script lang="ts">
		import { FileUploader } from '@tosic/uikit-svelte/file-uploader';

		let files = $state<readonly File[]>([]);
	</script>

	<FileUploader
		name="statements"
		multiple
		maxFiles={5}
		maxFileSize={2_000_000}
		fileTypes={{ allow: ['.csv', 'application/pdf'] }}
		bind:files
	/>
	```
-->
<script lang="ts">
	import { fileDrop } from '@tosic/uikit-core/attachments';
	import { validateFiles, type FileRejection } from '@tosic/uikit-core/files';
	import { announcementAttributes } from '../../utils/feedback.js';
	import { onFormReset } from '../../utils/form-reset.js';
	import Button from '../button/Button.svelte';
	import './file-uploader.css';
	import { defaultLabels } from './format.js';
	import { syncNativeFiles } from './native-files.js';
	import FileUploaderList from './FileUploaderList.svelte';
	import type {
		FileUploaderChangeSource,
		FileUploaderProps,
		FileUploaderTriggerProps
	} from './types.js';

	let {
		files = $bindable([]),
		accept,
		multiple = false,
		maxFiles,
		maxFileSize,
		fileTypes,
		validateFile,
		capture,
		disabled = false,
		name,
		form,
		required = false,
		drop = true,
		labels,
		hint,
		trigger,
		item,
		onfileschange,
		id,
		'aria-describedby': describedby,
		'aria-errormessage': errormessage,
		'aria-invalid': invalid,
		...rest
	}: FileUploaderProps = $props();

	let root = $state<HTMLDivElement>();
	let input = $state<HTMLInputElement>();
	let dragging = $state(false);
	let rejected = $state<readonly FileRejection[]>([]);
	let status = $state('');

	const text = $derived({ ...defaultLabels(multiple), ...labels });
	const triggerProps = $derived<FileUploaderTriggerProps>({
		id,
		type: 'button',
		disabled,
		'aria-describedby': describedby,
		'aria-errormessage': errormessage,
		'aria-invalid': invalid,
		onclick: open,
		'data-ui-file-uploader-trigger': ''
	});

	function open(): void {
		if (!disabled) input?.click();
	}

	/** Makes `next` the selection everywhere: the input, the binding and the callback. */
	function commit(
		next: readonly File[],
		source: FileUploaderChangeSource,
		result: { accepted?: readonly File[]; rejected?: readonly FileRejection[]; event?: Event } = {}
	): void {
		const accepted = result.accepted ?? [];
		const refused = result.rejected ?? [];

		if (input) syncNativeFiles(input, next);
		files = next;
		rejected = refused;
		status =
			source === 'pick' || source === 'drop' ? text.status(accepted.length, refused.length) : '';
		onfileschange?.({ files: next, accepted, rejected: refused, source, event: result.event });
	}

	/** The one path for picked and dropped files. Throws leave the previous selection in place. */
	function receive(candidates: readonly File[], source: 'pick' | 'drop', event: Event): void {
		if (disabled) return;

		try {
			const { accepted, rejected: refused } = validateFiles(candidates, {
				accept,
				multiple,
				maxFiles,
				maxFileSize,
				fileTypes,
				validateFile
			});

			commit(accepted, source, { accepted, rejected: refused, event });
		} catch (error) {
			if (input) syncNativeFiles(input, files);
			throw error;
		}
	}

	const syncFiles = (element: HTMLInputElement) => syncNativeFiles(element, files);

	const restore = (element: HTMLInputElement) => {
		const next = Array.from(element.files ?? []);

		if (next.length !== files.length || next.some((file, index) => file !== files[index])) {
			commit(next, 'reset');
		}
	};

	/** Empties the selection and the input, and reports `clear`. Focus goes to the trigger unless `focus` is false. */
	export function clear({ focus = true }: { focus?: boolean } = {}): void {
		commit([], 'clear');
		if (input) input.value = '';
		if (focus) root?.querySelector<HTMLElement>('[data-ui-file-uploader-trigger]')?.focus();
	}
</script>

<div
	{...rest}
	bind:this={root}
	data-ui-file-uploader
	data-dragging={(dragging && !disabled) || undefined}
	data-disabled={disabled || undefined}
	data-empty={files.length === 0 || undefined}
	{@attach drop
		? fileDrop({
				disabled,
				onDragging: (over) => (dragging = over),
				onDrop: (dropped, event) => receive(dropped, 'drop', event)
			})
		: undefined}
>
	<input
		bind:this={input}
		type="file"
		{name}
		{form}
		{accept}
		{multiple}
		{capture}
		{disabled}
		{required}
		tabindex="-1"
		aria-hidden="true"
		data-ui-file-uploader-input
		onchange={(event) => receive(Array.from(event.currentTarget.files ?? []), 'pick', event)}
		{@attach syncFiles}
		{@attach onFormReset(restore)}
	/>

	{#if trigger}
		{@render trigger({ props: triggerProps, open, disabled })}
	{:else}
		<Button {...triggerProps} label={text.choose} />
	{/if}

	{#if drop}
		<span data-ui-file-uploader-hint>
			{#if typeof hint === 'function'}{@render hint()}{:else}{hint ?? text.hint}{/if}
		</span>
	{/if}

	<span data-ui-file-uploader-status {...announcementAttributes('polite')}>{status}</span>

	{#if rejected.length > 0}
		<ul data-ui-file-uploader-rejected>
			{#each rejected as refusal}
				<li data-ui-file-uploader-rejected-item>
					<span data-ui-file-uploader-name>{refusal.file.name}</span>
					<span data-ui-file-uploader-reason>{text.reason(refusal)}</span>
				</li>
			{/each}
		</ul>
	{/if}

	<FileUploaderList
		{files}
		labels={text}
		{item}
		onremove={(file) =>
			commit(
				files.filter((entry) => entry !== file),
				'remove'
			)}
	/>
</div>
