<script lang="ts">
	import ConfirmDialog from './ConfirmDialog.svelte';
	import type { DialogCloseEvent } from '../dialog/types.js';

	let { onclose, onconfirm }: { onclose?: (e: DialogCloseEvent) => void; onconfirm?: () => void } =
		$props();
	let open = $state(true);
</script>

<ConfirmDialog
	bind:open
	form="remove-payment"
	{onclose}
	onconfirm={onconfirm as never}
	confirmLabel="Remove payment"
	cancelLabel="Keep payment"
	title="Remove scheduled payment?"
	description="The next transfer will not be sent."
>
	<form id="remove-payment" method="dialog">
		<label>Reason <input name="reason" required /></label>
	</form>
</ConfirmDialog>
