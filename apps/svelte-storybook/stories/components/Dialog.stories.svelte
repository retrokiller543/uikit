<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';
	import { Dialog, type DialogSize } from '@tosic/uikit-svelte/dialog';

	const { Story } = defineMeta({
		title: 'Components/Dialog',
		component: Dialog,
		tags: ['autodocs']
	});

	const sizes: DialogSize[] = ['small', 'medium', 'large'];
</script>

<script lang="ts">
	let open = $state(false);
	let unsaved = $state(true);
	let result = $state('none yet');
</script>

{#snippet sessionBody()}
	Sign in again to keep working. Clicking the backdrop dismisses this dialog.
{/snippet}

{#snippet sizeBody()}The width is a preset; the theme styles everything else.{/snippet}

<Story name="With a trigger" asChild>
	<Dialog onclose={({ returnValue }) => (result = returnValue || 'dismissed')}>
		{#snippet trigger({ attachment })}
			<button type="button" {@attach attachment}>Edit account</button>
		{/snippet}
		{#snippet title()}Edit account{/snippet}
		{#snippet description()}Changes apply to future statements.{/snippet}
		{#snippet body()}
			<!-- svelte-ignore a11y_autofocus -->
			<label>Account name <input value="Everyday account" autofocus /></label>
		{/snippet}
		{#snippet footer({ close })}
			<button type="button" onclick={() => close('cancelled')}>Cancel</button>
			<button type="button" onclick={() => close('saved')}>Save</button>
		{/snippet}
	</Dialog>
	<p>Closed with: {result}</p>
</Story>

<Story name="Controlled with bind:open" asChild>
	<button type="button" onclick={() => (open = true)}>Open from the page</button>
	<p>open: {open}</p>
	<Dialog bind:open closeOnOutside title="Session expired" body={sessionBody}>
		{#snippet footer({ close })}
			<button type="button" onclick={() => close()}>Dismiss</button>
		{/snippet}
	</Dialog>
</Story>

<Story name="Sizes" asChild>
	{#each sizes as size (size)}
		<Dialog {size} title="{size} dialog" body={sizeBody}>
			{#snippet trigger({ attachment })}
				<button type="button" {@attach attachment}>{size}</button>
			{/snippet}
		</Dialog>
	{/each}
</Story>

<Story name="Vetoing a close request" asChild>
	<label><input type="checkbox" bind:checked={unsaved} /> Unsaved changes</label>
	<Dialog onrequestclose={(event) => unsaved && event.preventDefault()}>
		{#snippet trigger({ attachment })}
			<button type="button" {@attach attachment}>Edit draft</button>
		{/snippet}
		{#snippet title()}Edit draft{/snippet}
		{#snippet description()}Escape and Cancel are refused while changes are unsaved.{/snippet}
		{#snippet body()}
			<!-- svelte-ignore a11y_autofocus -->
			<textarea aria-label="Draft" rows="3" autofocus></textarea>
		{/snippet}
		{#snippet footer({ close, requestClose })}
			<button type="button" onclick={() => requestClose('cancel')}>Cancel</button>
			<button type="button" onclick={() => close('saved')}>Save</button>
		{/snippet}
	</Dialog>
</Story>

<Story name="Native form" asChild>
	<Dialog onclose={({ returnValue }) => (result = returnValue)}>
		{#snippet trigger({ attachment })}
			<button type="button" {@attach attachment}>Rename</button>
		{/snippet}
		{#snippet title()}Rename file{/snippet}
		{#snippet body()}
			<form id="rename" method="dialog">
				<!-- svelte-ignore a11y_autofocus -->
				<label>Name <input name="name" value="report.pdf" required autofocus /></label>
			</form>
		{/snippet}
		{#snippet footer({ close })}
			<button type="button" onclick={() => close('cancel')}>Cancel</button>
			<button form="rename" value="rename">Rename</button>
		{/snippet}
	</Dialog>
	<p>returnValue: {result}</p>
</Story>
