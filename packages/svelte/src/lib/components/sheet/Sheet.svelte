<!--
	@component
	A modal panel attached to one edge of the viewport, on the native `<dialog>` element opened with
	`showModal()`: it sits in the top layer, makes the rest of the page inert, contains focus and
	closes on Escape. It behaves exactly like Dialog; only the geometry differs.

	`side` picks the edge (`start` and `end` follow the writing direction) and `size` the panel's
	extent across it: its width on `start` and `end`, its height on `top` and `bottom`. Both are
	exposed as `data-side` and `data-size`.

	`title` (required) is the visible heading and names the sheet; `description` is connected with
	`aria-describedby`. `body` and `footer` receive `close(returnValue)`, which closes at once, and
	`requestClose(returnValue)`, which `onrequestclose` can veto. Escape and, with `closeOnOutside`, a
	backdrop click take the veto path too. Unlike Dialog, `closeOnOutside` defaults to true.

	Bind `open` to control the sheet, or render the control that opens it from `trigger`: put
	`{@attach attachment}` on a real button. The attachment sets `aria-haspopup`, `aria-expanded` and
	`aria-controls`, toggles the sheet on click and, with `restoreFocus`, gets focus back on close.

	The consumer's `class` and every other attribute go to the `<dialog>` element.

	Structural CSS only: the panel touches its edge, spans the other axis and scrolls its body. A
	theme draws the surface, the backdrop and any slide-in from `[data-ui-sheet]`, its parts,
	`data-side` and `data-size`.

	@example
	```svelte
	<script lang="ts">
		import { Sheet } from '@tosic/uikit-svelte/sheet';
	</script>

	<Sheet side="start" size="small">
		{#snippet trigger({ attachment })}
			<button type="button" {@attach attachment}>Menu</button>
		{/snippet}
		{#snippet title()}Navigation{/snippet}
		{#snippet body()}<nav>...</nav>{/snippet}
	</Sheet>
	```
-->
<script lang="ts">
	import './sheet.css';
	import DialogBase from '../dialog/DialogBase.svelte';
	import type { SheetProps } from './types.js';

	let {
		open = $bindable(),
		side = 'end',
		size = 'medium',
		closeOnOutside = true,
		...rest
	}: SheetProps = $props();
</script>

<DialogBase kind="sheet" bind:open {size} {closeOnOutside} data-side={side} {...rest} />
