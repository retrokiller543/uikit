<script lang="ts">
	import type { Attachment } from 'svelte/attachments';
	import Callout from './Callout.svelte';
	import type { CalloutAnnouncement, CalloutVariant } from './types.js';

	type Props = {
		variant?: CalloutVariant;
		announcement?: CalloutAnnouncement;
		withIcon?: boolean;
		message?: string;
		onattach?: (element: HTMLDivElement) => void;
	};

	let {
		variant,
		announcement,
		withIcon = false,
		message = 'Opening balance updated.',
		onattach
	}: Props = $props();

	const capture: Attachment<HTMLDivElement> = (element) => {
		element.dataset.attached = '';
		onattach?.(element);
	};
</script>

{#snippet iconSnippet()}<svg aria-hidden="true" viewBox="0 0 16 16">
		<path d="M8 2v8" />
	</svg>{/snippet}

<Callout
	{variant}
	{announcement}
	icon={withIcon ? iconSnippet : undefined}
	id="balance-message"
	class="consumer-callout"
	aria-label="Balance update"
	{@attach capture}
>
	{message}
</Callout>
