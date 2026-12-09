<script lang="ts">
	import { untrack } from 'svelte';
	import Switch from './Switch.svelte';
	import type { SwitchChangeEvent, SwitchSize } from './types.js';

	type Props = {
		defaultChecked?: boolean;
		disabled?: boolean;
		required?: boolean;
		size?: SwitchSize;
		onchange?: (event: SwitchChangeEvent) => void;
	};

	let {
		defaultChecked = false,
		disabled = false,
		required = false,
		size,
		onchange
	}: Props = $props();
	let checked = $state(untrack(() => defaultChecked));
</script>

<form>
	<Switch name="notifications" value="enabled" bind:checked {disabled} {required} {size} {onchange}>
		{#snippet label()}Notifications{/snippet}
		{#snippet description()}Send account updates by email.{/snippet}
	</Switch>

	<button type="reset">Reset</button>
</form>
<output data-testid="switch-state">{checked ? 'checked' : 'unchecked'}</output>
