<!-- Test-only: a virtual DataView made from plain props, so the server and the browser make the same one. -->
<script lang="ts">
	import { untrack } from 'svelte';
	import { createVirtualizer } from '../../virtual/virtualizer.js';
	import { manyAccounts } from '../../test/collection-fixtures.svelte.js';
	import DataViewVirtualHost from './DataViewVirtualHost.svelte';
	import type { DataViewLayout } from './types.js';

	type Props = {
		layout?: DataViewLayout;
		initialRect?: { width: number; height: number };
	};

	let { layout, initialRect }: Props = $props();

	const virtualizer = untrack(() =>
		createVirtualizer({ estimateSize: () => 20, overscan: 0, threshold: 50, initialRect })
	);
</script>

<DataViewVirtualHost {layout} {virtualizer} items={manyAccounts(60)} />
