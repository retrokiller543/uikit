<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';

	const { Story } = defineMeta({
		title: 'Attachments/Shortcut',
		tags: ['autodocs'],
		parameters: {
			docs: {
				description: {
					component:
						'`shortcut(keys, handler)` binds a chord such as `Mod+K` (Ctrl on Windows and Linux, Cmd on macOS). By default it listens only while focus is inside the attached element and ignores typing in editable fields; `scope: "document"` listens everywhere.'
				}
			}
		}
	});
</script>

<script lang="ts">
	import { shortcut } from '@tosic/uikit-svelte/attachments';

	let scoped = $state(0);
	let global = $state(0);
</script>

<Story name="Focus scoped" asChild>
	<div class="scope" {@attach shortcut('Mod+K', () => (scoped += 1))}>
		<button type="button">Focus me, then press <kbd>Mod</kbd>+<kbd>K</kbd></button>
		<input aria-label="Typing here is ignored" placeholder="Typing here is ignored" />
		<output>Pressed {scoped} times</output>
	</div>
</Story>

<Story name="Document scope" asChild>
	<div class="scope" {@attach shortcut('Shift+?', () => (global += 1), { scope: 'document' })}>
		<p>Press <kbd>?</kbd> anywhere on the page.</p>
		<output>Pressed {global} times</output>
	</div>
</Story>

<style>
	.scope {
		display: grid;
		gap: var(--space-3);
		justify-items: start;
		padding: var(--space-4);
		border: 1px solid var(--border);
		border-radius: var(--radius-lg);
	}

	p {
		margin: 0;
	}

	kbd {
		padding: 0 var(--space-1);
		border: 1px solid var(--border-strong);
		border-radius: var(--radius-sm);
		font: 500 12px/18px var(--font-mono);
	}

	input {
		height: 36px;
		padding: 0 var(--space-3);
		border: 1px solid var(--border-strong);
		border-radius: var(--radius-md);
		background: var(--surface);
		color: var(--text);
		font: inherit;
	}

	output {
		color: var(--text-muted);
	}
</style>
