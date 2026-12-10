<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';
	import { Field } from '@tosic/uikit-svelte/field';
	import { FileUploader } from '@tosic/uikit-svelte/file-uploader';
	import { ProgressBar } from '@tosic/uikit-svelte/progress-bar';

	const { Story } = defineMeta({
		title: 'Components/FileUploader',
		component: FileUploader,
		tags: ['autodocs']
	});
</script>

<script lang="ts">
	let single = $state<readonly File[]>([]);
	let bound = $state<readonly File[]>([]);
	let uploads = $state<readonly File[]>([]);
	let progress = $state(0);
	let events = $state<string[]>([]);
	let submitted = $state('');
	let cleared = $state<FileUploader>();
</script>

<Story name="Single file" asChild>
	<div class="width">
		<FileUploader name="statement" accept=".csv" drop={false} bind:files={single} />
		<p>files: {single.map((file) => file.name).join(', ') || 'none'}</p>
	</div>
</Story>

<Story name="Limits and rejections" asChild>
	<div class="width">
		<FileUploader
			name="receipts"
			multiple
			maxFiles={3}
			maxFileSize={500_000}
			fileTypes={{ allow: ['image/*', '.pdf'], deny: ['image/svg+xml'] }}
			bind:files={bound}
			onfileschange={({ source, accepted, rejected }) =>
				(events = [
					`${source}: ${accepted.length} accepted, ${rejected.length} rejected`,
					...events
				])}
		/>
		<ul>
			{#each events as event, index (index)}<li>{event}</li>{/each}
		</ul>
	</div>
</Story>

<Story name="In a Field" asChild>
	<div class="width">
		<Field issues={[{ message: 'Attach the signed statement.' }]} required>
			{#snippet label()}Signed statement{/snippet}
			{#snippet control(props)}
				<FileUploader name="signed" accept=".pdf" {...props} />
			{/snippet}
			{#snippet description()}A PDF, up to 2 MB.{/snippet}
			{#snippet errors(issues)}
				{#each issues as issue (issue.message)}<p>{issue.message}</p>{/each}
			{/snippet}
		</Field>
	</div>
</Story>

<Story name="In a form" asChild>
	<form
		class="width"
		onsubmit={(event) => {
			event.preventDefault();
			submitted = new FormData(event.currentTarget)
				.getAll('attachments')
				.map((entry) => (entry as File).name)
				.join(', ');
		}}
	>
		<FileUploader name="attachments" multiple required bind:this={cleared} />
		<div class="row">
			<button type="submit">Submit</button>
			<button type="reset">Reset</button>
			<button type="button" onclick={() => cleared?.clear()}>Clear</button>
		</div>
		<p>submitted: {submitted || 'nothing yet'}</p>
	</form>
</Story>

<Story name="Upload progress" asChild>
	<div class="width">
		<FileUploader multiple bind:files={uploads}>
			{#snippet item(file, { remove, removeLabel })}
				<span class="grow">{file.name}</span>
				<ProgressBar aria-label={`Uploading ${file.name}`} value={progress} max={100} />
				<button type="button" data-ui-file-uploader-remove onclick={remove}>{removeLabel}</button>
			{/snippet}
		</FileUploader>
		<button type="button" onclick={() => (progress = Math.min(100, progress + 25))}>
			Advance upload
		</button>
	</div>
</Story>

<Story name="Custom trigger and hint" asChild>
	<div class="width">
		<FileUploader
			name="photos"
			accept="image/*"
			capture="environment"
			multiple
			labels={{ list: 'Valda foton', remove: (name) => `Ta bort ${name}` }}
		>
			{#snippet trigger({ props })}
				<button {...props}>Take a photo</button>
			{/snippet}
			{#snippet hint()}Drop photos here, or use the camera.{/snippet}
		</FileUploader>
	</div>
</Story>

<Story name="Disabled" asChild>
	<div class="width"><FileUploader disabled name="locked" /></div>
</Story>

<style>
	.width {
		display: grid;
		gap: var(--space-2);
		width: 24rem;
	}

	.row {
		display: flex;
		gap: var(--space-2);
	}

	.grow {
		flex: 1;
	}

	p,
	ul {
		margin: 0;
	}
</style>
