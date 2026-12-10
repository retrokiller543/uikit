<script lang="ts">
	import { untrack } from 'svelte';
	import Disclosure from './Disclosure.svelte';
	import type { DisclosureMount, DisclosureOpenChange } from './types.js';

	type Props = {
		defaultOpen?: boolean;
		disabled?: boolean;
		mount?: DisclosureMount;
		onopenchange?: (change: DisclosureOpenChange) => void;
		onclick?: (event: MouseEvent) => void;
		/** Call `toggle` after an await, when Svelte has cleared `currentTarget`. */
		deferToggle?: boolean;
	};

	let {
		defaultOpen = false,
		disabled = false,
		mount = 'always',
		onopenchange,
		onclick,
		deferToggle = false
	}: Props = $props();
	let open = $state(untrack(() => defaultOpen));
</script>

<Disclosure bind:open {disabled} {mount} {onopenchange} id="root" class="custom" data-testid="root">
	{#snippet trigger({ props, toggle })}
		<button
			{...props}
			onclick={async (event) => {
				onclick?.(event);
				if (deferToggle) await Promise.resolve();
				toggle(event);
			}}
		>
			Account details
		</button>
	{/snippet}
	<label>Nickname <input value="Everyday" /></label>
</Disclosure>
<output data-testid="disclosure-state">{open ? 'open' : 'closed'}</output>
