<script lang="ts">
	import { untrack } from 'svelte';
	import Sheet from './Sheet.svelte';
	import type { SheetProps } from './types.js';

	type Props = Partial<SheetProps> & {
		/** Starts bound to `undefined` instead of `false`. */
		unset?: boolean;
	};

	let { unset = false, ...props }: Props = $props();
	let open = $state<boolean | undefined>(untrack(() => unset) ? undefined : false);
</script>

<button type="button" onclick={() => (open = true)}>Open externally</button>

<Sheet bind:open data-testid="sheet" class="custom" {...props}>
	{#snippet trigger({ attachment })}
		<button type="button" {@attach attachment}>Open menu</button>
	{/snippet}
	{#snippet title()}Menu{/snippet}
	{#snippet description()}Pages of this account.{/snippet}
	{#snippet body()}<a href="#accounts">Accounts</a>{/snippet}
	{#snippet footer({ close })}
		<button type="button" onclick={() => close('done')}>Done</button>
	{/snippet}
</Sheet>

<output data-testid="state">{open === undefined ? 'unset' : open ? 'open' : 'closed'}</output>
