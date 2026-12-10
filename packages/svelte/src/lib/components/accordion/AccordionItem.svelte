<!--
	@component
	One section of an Accordion: a heading holding the header button, and the panel it controls.
	Internal: not part of the public API.
-->
<script lang="ts" generics="Value extends string, Data">
	import type { Snippet } from 'svelte';
	import {
		contentProps,
		disclosureIds,
		triggerProps
	} from '../disclosure/disclosure-model.svelte.js';
	import type { AccordionItem, AccordionItemState, AccordionModel } from './types.js';

	let {
		item,
		accordion,
		base,
		level,
		panel,
		header
	}: {
		item: AccordionItem<Value, Data>;
		accordion: AccordionModel<Value, Data>;
		/** Hydration-stable id prefix for this section. */
		base: string;
		level: number;
		panel?: Snippet<[AccordionItem<Value, Data>, AccordionItemState]>;
		header?: Snippet<[AccordionItem<Value, Data>, AccordionItemState]>;
	} = $props();

	const ids = $derived(disclosureIds(base));
	const open = $derived(accordion.isOpen(item.value));
	const disabled = $derived(accordion.disabled || Boolean(item.disabled));
	const state: AccordionItemState = {
		get open() {
			return open;
		},
		get disabled() {
			return disabled;
		}
	};

	function register(element: HTMLButtonElement) {
		return accordion.register(item.value, element);
	}

	function keydown(event: KeyboardEvent): void {
		if (event.altKey || event.ctrlKey || event.metaKey) return;
		if (accordion.navigate(event.key)) event.preventDefault();
	}
</script>

<div
	data-ui-accordion-item
	data-state={open ? 'open' : 'closed'}
	data-disabled={disabled || undefined}
>
	<svelte:element this={`h${level}`} data-ui-accordion-heading>
		<button
			{...triggerProps(ids, open, disabled)}
			aria-disabled={accordion.isLocked(item.value) || undefined}
			data-ui-accordion-trigger
			data-state={open ? 'open' : 'closed'}
			onclick={(event) => accordion.toggle(item, event, event.currentTarget)}
			onfocus={() => accordion.activate(item.value)}
			onkeydown={keydown}
			{@attach register}
		>
			{#if header}{@render header(item, state)}{:else}{item.label}{/if}
		</button>
	</svelte:element>
	<div
		{...contentProps(ids, open, 'region')}
		data-ui-accordion-content
		data-state={open ? 'open' : 'closed'}
	>
		{#if panel}{@render panel(item, state)}{:else}{item.content}{/if}
	</div>
</div>
