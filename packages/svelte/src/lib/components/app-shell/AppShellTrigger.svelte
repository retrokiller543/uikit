<!--
	@component
	Opens and closes an openable region of an app shell from `defineAppShell`. Its snippet renders the
	control and receives `{ attachment, open, openRegion, closeRegion, toggle }`: apply
	`{@attach attachment}` to a real button; see `defineAppShell` for what it carries.
-->
<script lang="ts">
	import { getContext, untrack, type Snippet } from 'svelte';
	import type { Attachment } from 'svelte/attachments';
	import { claimAttributes } from '../dialog/trigger.js';
	import type { AppShellBinding, AppShellModel } from './app-shell-model.svelte.js';
	import { AppShellError } from './errors.js';
	import type { AppShellTriggerContext } from './types.js';

	type Props = {
		__shell: AppShellBinding;
		for: string;
		children: Snippet<[AppShellTriggerContext]>;
		modes?: readonly string[];
	};

	let { __shell, for: region, children, modes }: Props = $props();

	const shell = untrack(() => __shell);
	const model = getContext<AppShellModel | undefined>(shell.root);

	if (!model) {
		throw new AppShellError(
			'outside-root',
			`AppShell: the Trigger for "${untrack(() => region)}" must be inside its Root.`
		);
	}

	const controls = $derived(model.openControls(region, 'trigger', 'throw'));
	const toggle = () => controls.toggle();
	let node = $state<HTMLElement>();

	/** Safari doesn't focus a clicked button, so the drawer is told where to return the focus. */
	const attachment: Attachment<HTMLElement> = (element) => {
		const release = claimAttributes(element, { 'data-ui-app-shell-trigger': '' });

		const click = () => {
			if (!controls.open) model.setOpener(region, element);

			toggle();
		};

		node = element;
		element.addEventListener('click', click);

		return () => {
			element.removeEventListener('click', click);
			release();
			if (node === element) node = undefined;
		};
	};
	const context: AppShellTriggerContext = {
		attachment,
		get open() {
			return controls.open;
		},
		openRegion: () => controls.openRegion(),
		closeRegion: () => controls.closeRegion(),
		toggle
	};

	$effect(() => {
		const expanded = model.expanded(region);

		if (node && expanded !== undefined) {
			const drawer = model.presentationOf(region) === 'drawer';

			return claimAttributes(node, {
				'aria-controls': drawer ? model.drawerElementId(region) : model.regionElementId(region),
				'aria-expanded': String(expanded),
				'aria-haspopup': drawer ? 'dialog' : undefined
			});
		}
	});
</script>

{#if !modes || modes.includes(model.mode)}
	{@render children(context)}
{/if}
