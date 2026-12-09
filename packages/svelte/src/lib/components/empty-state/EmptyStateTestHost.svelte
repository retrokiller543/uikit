<script lang="ts">
	import type { Attachment } from 'svelte/attachments';
	import EmptyState from './EmptyState.svelte';

	type Props = {
		full?: boolean;
		headingLevel?: 2 | 3 | 4 | 5 | 6;
		onattach?: (element: HTMLDivElement) => void;
	};

	let { full = true, headingLevel, onattach }: Props = $props();

	const capture: Attachment<HTMLDivElement> = (element) => {
		element.dataset.attached = '';
		onattach?.(element);
	};
</script>

{#snippet illustration()}<svg aria-hidden="true" viewBox="0 0 20 20">
		<path d="M2 2h16" />
	</svg>{/snippet}
{#snippet description()}<p>Import a statement or add your first transaction.</p>{/snippet}
{#snippet actions()}
	<button type="button">Add transaction</button>
	<a href="/import">Import statement</a>
{/snippet}

<EmptyState
	illustration={full ? illustration : undefined}
	description={full ? description : undefined}
	actions={full ? actions : undefined}
	title="No transactions yet"
	{headingLevel}
	id="transaction-empty-state"
	class="consumer-empty-state"
	{@attach capture}
></EmptyState>
