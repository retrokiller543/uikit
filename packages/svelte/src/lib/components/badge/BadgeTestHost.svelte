<script lang="ts">
	import type { Attachment } from 'svelte/attachments';
	import Badge from './Badge.svelte';
	import type { BadgeVariant } from './types.js';

	type Props = {
		variant?: BadgeVariant;
		onclick?: (event: MouseEvent) => void;
	};

	let { variant, onclick }: Props = $props();

	const identify: Attachment<HTMLSpanElement> = (element) => {
		element.dataset.testAttached = 'true';

		return () => delete element.dataset.testAttached;
	};
</script>

<Badge
	{variant}
	id="account-status"
	title="Current account status"
	class="custom-badge"
	{onclick}
	{@attach identify}
>
	<strong>Reconciled</strong>
</Badge>
