<!--
	@component
	A modal that asks for a decision with consequences, on Dialog's native modal and with
	`role="alertdialog"`. `title` and `description` are required, so the dialog always names the
	decision and says what follows from it. `confirmLabel` and `cancelLabel` are the two buttons'
	text; `children` holds optional detail between the description and the actions.

	Focus starts on cancel, the safe choice, or on confirm with `initialFocus="confirm"`. Escape
	cancels; a backdrop click does not. Both buttons are `type="button"`, so a ConfirmDialog inside a
	`<form>` never submits it.

	`onconfirm` may return a promise. Until it settles the dialog stays open with `data-busy`, both
	buttons are `aria-disabled`, and Escape is ignored. When it resolves the dialog closes with the
	return value `confirm`; when it rejects the dialog stays open, shows `data-failed` and calls
	`onerror`. Cancel closes with the return value `cancel`. To use a native form instead, put a
	`<form method="dialog">` in `children` and give its id as `form`: the confirm button then submits
	it and the dialog closes with the return value `confirm`.

	The consumer's `class` and every other attribute go to the `<dialog>` element. The open state,
	`trigger` and the `onopenchange`, `onrequestclose` and `onclose` events work as in Dialog.

	@example
	```svelte
	<ConfirmDialog
		confirmLabel="Delete"
		cancelLabel="Keep"
		onconfirm={() => deleteAccount()}
		onerror={(error) => report(error)}
	>
		{#snippet trigger({ attachment })}
			<button type="button" {@attach attachment}>Delete account</button>
		{/snippet}
		{#snippet title()}Delete account?{/snippet}
		{#snippet description()}This permanently removes access to the account.{/snippet}
	</ConfirmDialog>
	```
-->
<script lang="ts">
	import DialogBase from '../dialog/DialogBase.svelte';
	import type { ConfirmDialogProps } from './types.js';

	let {
		open = $bindable(),
		title,
		description,
		children,
		confirmLabel,
		cancelLabel,
		initialFocus = 'cancel',
		onconfirm,
		onerror,
		form,
		size = 'small',
		onrequestclose,
		...rest
	}: ConfirmDialogProps = $props();

	let busy = $state(false);
	let failed = $state(false);

	async function confirm(close: (returnValue: string) => void): Promise<void> {
		if (busy) return;

		failed = false;
		busy = true;
		try {
			await onconfirm?.();
			close('confirm');
		} catch (error) {
			failed = true;
			if (!onerror) throw error;
			onerror(error);
		} finally {
			busy = false;
		}
	}
</script>

<DialogBase
	kind="confirm-dialog"
	dialogRole="alertdialog"
	bind:open
	{title}
	{description}
	{size}
	{...rest}
	data-busy={busy ? '' : undefined}
	data-failed={failed ? '' : undefined}
	onrequestclose={(event) => {
		onrequestclose?.(event);
		if (busy) event.preventDefault();
	}}
>
	{#snippet body()}
		{@render children?.()}
	{/snippet}
	{#snippet footer({ close, requestClose })}
		<!-- Native showModal() focuses the autofocus control; that is how the safe choice gets focus. -->
		<!-- svelte-ignore a11y_autofocus -->
		<button
			type="button"
			data-ui-confirm-dialog-cancel
			aria-disabled={busy ? 'true' : undefined}
			autofocus={initialFocus === 'cancel'}
			onclick={() => !busy && close('cancel')}
		>
			{#if typeof cancelLabel === 'string'}{cancelLabel}{:else}{@render cancelLabel()}{/if}
		</button>
		<!-- svelte-ignore a11y_autofocus -->
		<button
			type={form ? 'submit' : 'button'}
			{form}
			value="confirm"
			data-ui-confirm-dialog-confirm
			aria-disabled={busy ? 'true' : undefined}
			autofocus={initialFocus === 'confirm'}
			onclick={form ? undefined : () => confirm(close)}
		>
			{#if typeof confirmLabel === 'string'}{confirmLabel}{:else}{@render confirmLabel()}{/if}
		</button>
	{/snippet}
</DialogBase>
