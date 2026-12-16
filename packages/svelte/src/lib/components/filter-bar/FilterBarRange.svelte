<!--
	@component
	The two number inputs of a range criterion's panel. Each side keeps what the user types and the
	pair is written to the query after `debounce` milliseconds, or when an input changes or the panel
	closes. A change to the criterion from outside, such as a reset, replaces the text and cancels a
	pending write, so it is never undone. Internal: not part of the public API.
-->
<script lang="ts">
	import { untrack } from 'svelte';
	import type { RangeValue } from '@tosic/uikit-core/collection';
	import Input from '../field/Input.svelte';
	import { rangeBounds } from './criterion-value.js';
	import type { FilterBarLabels } from './types.js';

	type Props = {
		/** The criterion's current value. */
		value: RangeValue;
		/** Writes the criterion's value to the query. */
		set: (value: RangeValue) => void;
		/** The names of the two inputs. */
		labels: Pick<FilterBarLabels, 'min' | 'max'>;
		/** The milliseconds to wait after the last keystroke before writing. Zero writes at once. */
		debounce?: number;
	};

	let { value, set, labels, debounce = 0 }: Props = $props();

	let min = $state.raw(untrack(() => rangeBounds(value).min));
	let max = $state.raw(untrack(() => rangeBounds(value).max));
	let timer: ReturnType<typeof setTimeout> | undefined;

	function cancel(): void {
		clearTimeout(timer);
		timer = undefined;
	}

	function commit(): void {
		cancel();
		set({ ...(min !== undefined && { min }), ...(max !== undefined && { max }) });
	}

	function edit(): void {
		cancel();

		if (debounce > 0) timer = setTimeout(commit, debounce);
		else commit();
	}

	function flush(): void {
		if (timer !== undefined) commit();
	}

	$effect(() => {
		const next = rangeBounds(value);

		cancel();
		min = next.min;
		max = next.max;
	});

	$effect(() => flush);
</script>

<Input
	type="number"
	form=""
	aria-label={labels.min}
	bind:value={() => min, (next) => ((min = next), edit())}
	onchange={flush}
/>
<Input
	type="number"
	form=""
	aria-label={labels.max}
	bind:value={() => max, (next) => ((max = next), edit())}
	onchange={flush}
/>
