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

	const set = (open: boolean) => model.setOpen(region, open, 'trigger');
	const toggle = () => set(!model.isOpen(region));
	let node = $state<HTMLElement>();

	const attachment: Attachment<HTMLElement> = (element) => {
		const release = claimAttributes(element, { 'data-ui-app-shell-trigger': '' });

		node = element;
		element.addEventListener('click', toggle);

		return () => {
			element.removeEventListener('click', toggle);
			release();
			if (node === element) node = undefined;
		};
	};

	// Only a region that is placed and follows its open state is expanded or collapsed by this button.
	$effect(() => {
		const expanded = model.expanded(region);

		if (node && expanded !== undefined) {
			return claimAttributes(node, {
				'aria-controls': model.regionElementId(region),
				'aria-expanded': String(expanded)
			});
		}
	});

	const context: AppShellTriggerContext = {
		attachment,
		get open() {
			return model.isOpen(region);
		},
		openRegion: () => set(true),
		closeRegion: () => set(false),
		toggle
	};
</script>

{#if !modes || modes.includes(model.mode)}
	{@render children(context)}
{/if}
