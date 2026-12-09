<script lang="ts">
	import type { Attachment } from 'svelte/attachments';
	import Separator from './Separator.svelte';
	import type { SeparatorOrientation } from './types.js';

	type Props = {
		orientation?: SeparatorOrientation;
		onclick?: (event: MouseEvent) => void;
	};

	let { orientation, onclick }: Props = $props();

	const identify: Attachment<HTMLHRElement> = (element) => {
		element.dataset.testAttached = 'true';

		return () => delete element.dataset.testAttached;
	};
</script>

<Separator
	{orientation}
	class="custom-separator"
	aria-label="Section boundary"
	{onclick}
	{@attach identify}
/>
