<script lang="ts">
	import type { Attachment } from 'svelte/attachments';
	import Textarea from './Textarea.svelte';

	type Props = {
		bound?: boolean;
		defaultValue?: string;
		disabled?: boolean;
		readonly?: boolean;
		oninput?: (value: string, eventValue: string) => void;
	};

	let { bound = true, defaultValue, disabled = false, readonly = false, oninput }: Props = $props();
	let value = $state('Opening balance');

	const identify: Attachment<HTMLTextAreaElement> = (element) => {
		element.dataset.textareaAttachment = 'true';

		return () => delete element.dataset.textareaAttachment;
	};
</script>

<form>
	<label for="notes">Notes</label>
	{#if bound}
		<Textarea
			id="notes"
			name="notes"
			bind:value
			{defaultValue}
			{disabled}
			{readonly}
			placeholder="Add reconciliation notes"
			class="custom-textarea"
			rows={4}
			oninput={(event) => oninput?.(value, event.currentTarget.value)}
			{@attach identify}
		/>
	{:else}
		<Textarea
			id="notes"
			name="notes"
			{defaultValue}
			{disabled}
			{readonly}
			placeholder="Add reconciliation notes"
			class="custom-textarea"
			rows={4}
			oninput={(event) => oninput?.(value, event.currentTarget.value)}
			{@attach identify}
		/>
	{/if}

	<button type="reset">Reset</button>
	<button type="button" onclick={() => (value = 'Programmatic note')}>Set value</button>
</form>

<output data-testid="textarea-value">{value}</output>
