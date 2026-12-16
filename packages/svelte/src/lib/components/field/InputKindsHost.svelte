<script lang="ts">
	import Input from './Input.svelte';

	let {
		type,
		asString = false,
		round = false,
		zeroed = false,
		received = [],
		defaultValue
	}: {
		type: 'number' | 'range' | 'text';
		asString?: boolean;
		round?: boolean;
		zeroed?: boolean;
		received?: unknown[];
		defaultValue?: number;
	} = $props();
	let kind = $state<'text'>();
	let value = $state<number | string | undefined>(undefined);
</script>

<form>
	<Input
		type={kind ?? type}
		{defaultValue}
		step="any"
		aria-label="Field"
		bind:value={
			() => (asString && value !== undefined ? String(value) : value),
			(next) => {
				received.push(typeof next);
				value =
					round && typeof next === 'number'
						? Math.round(next * 100) / 100
						: zeroed
							? (next ?? 0)
							: next;
			}
		}
	/>
	<button type="reset">Reset</button>
</form>
<button type="button" onclick={() => (kind = 'text')}>Make text</button>
<button type="button" onclick={() => (value = 0)}>Set zero</button>
<button type="button" onclick={() => (value = 4)}>Set four</button>
<button type="button" onclick={() => (value = undefined)}>Clear</button>
<output data-testid="value">{String(value)}</output>
<output data-testid="kind">{typeof value}</output>
