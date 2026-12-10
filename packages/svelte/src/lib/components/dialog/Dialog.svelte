<!--
	@component
	A modal dialog on the native `<dialog>` element, opened with `showModal()`: it sits in the top
	layer, makes the rest of the page inert, contains focus and closes on Escape.

	`title` (required) is the visible heading and names the dialog; `description` is connected with
	`aria-describedby`. `body` and `footer` receive `close(returnValue)`, which closes at once, and
	`requestClose(returnValue)`, which `onrequestclose` can veto. Escape and, with `closeOnOutside`, a
	backdrop click take the veto path too. Put `autofocus` on the control that should get focus on
	open; otherwise the browser picks the first focusable one.

	Bind `open` to control the dialog, or render the control that opens it from `trigger`: put
	`{@attach attachment}` on a real button. The attachment sets `aria-haspopup`, `aria-expanded` and
	`aria-controls`, toggles the dialog on click and, with `restoreFocus`, gets focus back on close.
	With no trigger, focus returns to what had it before the dialog opened.

	The consumer's `class` and every other attribute go to the `<dialog>` element. The component owns
	no form state or action policy: the body may hold a `<form method="dialog">` whose submit
	buttons close the dialog with their `value` as the `returnValue`.

	Structural CSS only: the body scrolls inside the panel and each `size` has a width. A theme draws
	the surface, the backdrop and the spacing from `[data-ui-dialog]`, its parts and `data-size`.

	@example
	```svelte
	<script lang="ts">
		import { Dialog } from '@tosic/uikit-svelte/dialog';

		let open = $state(false);
	</script>

	<Dialog bind:open>
		{#snippet trigger({ attachment })}
			<button type="button" {@attach attachment}>Edit account</button>
		{/snippet}
		{#snippet title()}Edit account{/snippet}
		{#snippet description()}Changes apply to future statements.{/snippet}
		{#snippet body()}<input aria-label="Account name" autofocus />{/snippet}
		{#snippet footer({ close, requestClose })}
			<button type="button" onclick={() => requestClose()}>Cancel</button>
			<button type="button" onclick={() => close('saved')}>Save</button>
		{/snippet}
	</Dialog>
	```
-->
<script lang="ts">
	import DialogBase from './DialogBase.svelte';
	import type { DialogProps } from './types.js';

	let { open = $bindable(), size = 'medium', ...rest }: DialogProps = $props();
</script>

<DialogBase kind="dialog" bind:open {size} {...rest} />
