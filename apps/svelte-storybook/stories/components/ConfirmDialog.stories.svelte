<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';
	import { ConfirmDialog } from '@tosic/uikit-svelte/confirm-dialog';

	const { Story } = defineMeta({
		title: 'Components/ConfirmDialog',
		component: ConfirmDialog,
		tags: ['autodocs']
	});

	const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
</script>

<script lang="ts">
	let decision = $state('none yet');
	let attempts = $state(0);
	let failure = $state('');
</script>

<Story name="Cancel has focus" asChild>
	<ConfirmDialog
		confirmLabel="Delete permanently"
		cancelLabel="Keep account"
		onconfirm={() => {
			decision = 'deleted';
		}}
		onclose={({ returnValue }) => returnValue === 'cancel' && (decision = 'kept')}
	>
		{#snippet trigger({ attachment })}
			<button type="button" {@attach attachment}>Delete account</button>
		{/snippet}
		{#snippet title()}Delete Everyday account?{/snippet}
		{#snippet description()}This permanently removes access to the account.{/snippet}
		<p>Transactions stay in the audit log.</p>
	</ConfirmDialog>
	<p>Decision: {decision}</p>
</Story>

<Story name="Confirm has focus" asChild>
	<ConfirmDialog confirmLabel="Discard draft" cancelLabel="Keep editing" initialFocus="confirm">
		{#snippet trigger({ attachment })}
			<button type="button" {@attach attachment}>Close editor</button>
		{/snippet}
		{#snippet title()}Discard draft?{/snippet}
		{#snippet description()}Unsaved changes are lost.{/snippet}
	</ConfirmDialog>
</Story>

<Story name="Async confirm that fails once" asChild>
	<ConfirmDialog
		confirmLabel="Send"
		cancelLabel="Cancel"
		onconfirm={async () => {
			attempts += 1;
			failure = '';
			await wait(1200);
			if (attempts === 1) throw new Error('Network down');
		}}
		onerror={(error) => (failure = error instanceof Error ? error.message : 'Unknown error')}
		onclose={() => (failure = '')}
	>
		{#snippet trigger({ attachment })}
			<button type="button" {@attach attachment}>Send payment</button>
		{/snippet}
		{#snippet title()}Send 250 SEK?{/snippet}
		{#snippet description()}The first attempt fails after a second; the dialog stays open and
			confirm can be retried.{/snippet}
		<!-- Mounted while empty, so assistive technology announces the text when it appears. -->
		<p role="alert">{failure}</p>
	</ConfirmDialog>
	<p>Attempts: {attempts}</p>
</Story>

<Story name="Native form" asChild>
	<ConfirmDialog
		form="reason"
		confirmLabel="Remove"
		cancelLabel="Keep"
		onclose={({ returnValue }) => (decision = returnValue)}
	>
		{#snippet trigger({ attachment })}
			<button type="button" {@attach attachment}>Remove payment</button>
		{/snippet}
		{#snippet title()}Remove scheduled payment?{/snippet}
		{#snippet description()}The next transfer will not be sent.{/snippet}
		<form id="reason" method="dialog">
			<label>Reason <input name="reason" required /></label>
		</form>
	</ConfirmDialog>
	<p>returnValue: {decision}</p>
</Story>
