<!--
	@component
	The search field of a FilterBar: a kit `Input type="search"` named by the criterion's label. It
	keeps the text the user is typing and writes it to the query after `debounce` milliseconds, and
	takes the query's value back when the query changes from outside, such as a reset. Leaving the
	field and pressing Enter write at once, so typed text is never lost; switching to another window or tab does not count as leaving the field; the Enter that confirms an
	input composition is left alone. The field belongs to no form (`form=""`), so Enter never submits
	a surrounding form and its reset leaves the field and the query alone.
-->
<script lang="ts">
	import { untrack } from 'svelte';
	import type { CriterionDefinition, CriterionValue } from '@tosic/uikit-core/collection';
	import Input from '../field/Input.svelte';

	type Props = {
		/** The query of the collection the field edits. */
		query: { criteria: Record<string, CriterionValue> };
		/** The id of the search criterion. */
		id: string;
		/** The criterion's definition, whose label names the field. */
		definition: CriterionDefinition<any, CriterionValue>;
		/** The milliseconds to wait after the last keystroke before writing. Zero writes at once. */
		debounce?: number;
	};

	let { query, id, definition, debounce = 0 }: Props = $props();

	const current = $derived(String(query.criteria[id] ?? ''));
	let text = $state(untrack(() => current));
	let synced = untrack(() => current);
	let mounted = true;

	function commit(value: string): void {
		if (value === synced) return;

		synced = value;
		untrack(() => (query.criteria[id] = value));
	}

	$effect(() => () => (mounted = false));

	$effect(() => {
		if (current === synced) return;

		synced = current;
		text = current;
	});

	$effect(() => {
		const value = text;

		if (value === synced) return;
		if (debounce <= 0) return commit(value);

		const timer = setTimeout(() => commit(value), debounce);

		return () => clearTimeout(timer);
	});

	function submitOnEnter(event: KeyboardEvent): void {
		if (event.key !== 'Enter' || event.isComposing) return;

		commit(text);
	}

	function leave(event: FocusEvent): void {
		if (document.activeElement === event.currentTarget) return;

		queueMicrotask(() => mounted && commit(text));
	}
</script>

<Input
	type="search"
	form=""
	bind:value={text}
	aria-label={definition.label}
	placeholder={definition.label}
	onkeydown={submitOnEnter}
	onblur={leave}
	data-ui-filter-bar-search
/>
