<!--
	@component
	Shows the toasts of a store at an edge of the viewport. Mount it once, near the root of the app,
	and open toasts from anywhere with `toast('Saved')`, `toast.success`, `.info`, `.warning`,
	`.error`, `.loading`, `.custom` and `.promise`. For a second place on screen, make another store
	with `createToaster()` and pass it as `toaster`.

	A toast closes by itself after `duration`. Its timer pauses while a toast is hovered or has
	focus and while the page is hidden. A loading toast, and one with an `action` and no `duration` of
	its own, stays until it is dismissed. At most `limit` toasts show; older ones wait hidden with
	their time left. `ondismiss` on the toast tells why it closed.

	A new toast's title and description are announced once, politely or at once by its
	`announcement`, also when it waits hidden; an update is announced when that text changes. Toasts
	stay visible and usable above an open modal dialog. `hotkey` focuses the newest toast, Escape
	closes the focused one, and focus then goes to the next toast, else back to where it was.

	`item` renders every toast's content and `icon` its icon; a toast's own `content` or `icon` wins.
	Every text comes from `labels`.

	The consumer's `class` and every other attribute go to the root, `[data-ui-toaster]`, with
	`data-position` and `data-layout`. Structural CSS only: it places the toasts and lets clicks
	beside them through to the page. A theme pads `[data-ui-toaster-viewport]` to keep toasts off the
	edge, sets `--ui-toaster-gap` between them, and styles `[data-ui-toast]` and its parts by
	`data-variant`, `data-loading` and `data-state`. A closing toast has `data-state="closing"` and
	leaves when its own CSS animation or transition ends.

	@example
	```svelte
	<script lang="ts">
		import { Toaster, toast } from '@tosic/uikit-svelte/toast';
	</script>

	<Toaster position="bottom-end" />
	<button onclick={() => toast.success('Saved', { action: { label: 'Undo', onclick: undo } })}>
		Save
	</button>
	```
-->
<script lang="ts">
	import './toast.css';
	import { shortcut } from '@tosic/uikit-core/attachments';
	import { followModal } from '@tosic/uikit-core/overlays';
	import { createAnnouncer } from './announce.js';
	import { createInteraction } from './interaction.svelte.js';
	import { defaultLabels } from './labels.js';
	import ToastItem from './ToastItem.svelte';
	import { toast as sharedToaster, toasterInternals } from './store.svelte.js';
	import type { ToasterProps } from './types.js';

	let {
		toaster = sharedToaster,
		position = 'bottom-end',
		layout = 'list',
		limit = 3,
		duration = 4000,
		hotkey = 'F8',
		closeButton = true,
		labels,
		item,
		icon,
		...rest
	}: ToasterProps = $props();

	const internals = $derived(toasterInternals(toaster));
	const texts = $derived({ ...defaultLabels, ...labels });
	const open = $derived(toaster.toasts.filter((toast) => toast.state === 'open'));
	const oldestShown = $derived(open.at(-Math.max(1, limit))?.key ?? 0);
	const shown = $derived(open.filter((toast) => toast.key >= oldestShown));

	const announcer = createAnnouncer();
	const interaction = createInteraction(() => shown);

	function handleHotkey(event: KeyboardEvent): void {
		if (interaction.focusNewest()) event.preventDefault();
	}

	$effect(() => internals.attach());
	$effect(() => announcer.stop);
</script>

<div data-ui-toaster-place>
	<div
		{...rest}
		{@attach followModal}
		{@attach interaction.root}
		{@attach hotkey &&
			shortcut(hotkey, handleHotkey, {
				scope: 'document',
				allowInEditable: true,
				preventDefault: false
			})}
		data-ui-toaster
		data-position={position}
		data-layout={layout}
	>
		<div role="region" aria-label={texts.viewport} data-ui-toaster-viewport>
			<!-- svelte-ignore a11y_no_redundant_roles: Safari drops the list role with the list style -->
			<ol role="list" data-ui-toaster-list>
				{#each toaster.toasts as toast (toast.key)}
					<ToastItem
						{toast}
						hidden={toast.key < oldestShown}
						{duration}
						{closeButton}
						labels={texts}
						{internals}
						{interaction}
						announce={announcer.announce}
						{item}
						{icon}
					/>
				{/each}
			</ol>
		</div>
		{#each ['polite', 'assertive'] as const as politeness (politeness)}
			<div
				role="log"
				aria-live={politeness}
				aria-relevant="additions"
				data-ui-toaster-announcer
				data-politeness={politeness}
				{@attach announcer.region(politeness)}
			></div>
		{/each}
	</div>
</div>
