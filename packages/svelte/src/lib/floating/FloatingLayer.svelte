<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { AriaRole } from 'svelte/elements';
	import type { FloatingLayerKind } from './types.js';

	type Props = {
		id: string;
		content: Snippet;
		role?: AriaRole;
		ariaLabel?: string;
		ariaLabelledby?: string;
		ariaMultiselectable?: boolean;
		kind: FloatingLayerKind;
		interactive: boolean;
		maxWidth: string;
		maxHeight?: string;
		onPointerEnter?: () => void;
		onPointerLeave?: () => void;
		onKeyDown?: (event: KeyboardEvent) => void;
	};

	let {
		id,
		content,
		role,
		ariaLabel,
		ariaLabelledby,
		ariaMultiselectable,
		kind,
		interactive,
		maxWidth,
		maxHeight,
		onPointerEnter,
		onPointerLeave,
		onKeyDown
	}: Props = $props();
</script>

<div
	{id}
	{role}
	aria-label={ariaLabel}
	aria-labelledby={ariaLabelledby}
	aria-multiselectable={ariaMultiselectable || undefined}
	data-ui-floating-layer
	data-kind={kind}
	data-placement="top"
	data-interactive={interactive || undefined}
	style:--_floating-max-width={maxWidth}
	onpointerenter={onPointerEnter}
	onpointerleave={onPointerLeave}
	onkeydown={onKeyDown}
>
	<div
		data-ui-floating-content
		data-scroll={maxHeight !== undefined || undefined}
		style:--_floating-max-height={maxHeight}
	>
		{@render content()}
	</div>
	<span data-ui-floating-arrow aria-hidden="true"></span>
</div>
