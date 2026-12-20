<!-- Test-only: a virtual DataView whose parent makes it reorderable in `onMount`, until `settled`. -->
<script lang="ts">
	import { onMount, type ComponentProps } from 'svelte';
	import DataViewVirtualHost from './DataViewVirtualHost.svelte';

	type Props = Omit<ComponentProps<typeof DataViewVirtualHost>, 'reorderable'> & {
		/** Whether the view stops being reorderable, and so turns virtual. */
		settled?: boolean;
	};

	let { settled = false, ...rest }: Props = $props();

	let mounted = $state(false);

	onMount(() => {
		mounted = true;
	});
</script>

<DataViewVirtualHost {...rest} reorderable={mounted && !settled} />
