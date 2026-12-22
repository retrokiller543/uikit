<!--
	@component
	One region of an app shell from `defineAppShell`, written in Root's `children`. It renders nothing
	where it is written: Root renders it where the current mode's layout docks it. See
	`defineAppShell`.
-->
<script lang="ts">
	import { getContext, onDestroy, untrack } from 'svelte';
	import type {
		AppShellBinding,
		AppShellModel,
		RegionRegistration
	} from './app-shell-model.svelte.js';
	import { AppShellError } from './errors.js';

	type Props = RegionRegistration & { __shell: AppShellBinding };

	let { __shell, ...props }: Props = $props();

	const OPPOSITE = { top: 'bottom', bottom: 'top', start: 'end', end: 'start' } as const;

	const shell = untrack(() => __shell);
	const id = untrack(() => props.id);
	const model = getContext<AppShellModel | undefined>(shell.root);

	if (!model) {
		throw new AppShellError('outside-root', `AppShell: Region "${id}" must be inside its Root.`);
	}

	untrack(() => {
		if (props.children) return;

		for (const edge of shell.definition.regions[id]?.edges ?? []) {
			if (!props[edge] && !props[OPPOSITE[edge]]) {
				throw new AppShellError(
					'missing-edge',
					`AppShell: region "${id}" cannot render the edge "${edge}": give it a "${edge}" or "${OPPOSITE[edge]}" snippet, or children.`
				);
			}
		}
	});

	onDestroy(model.registerRegion(untrack(() => props)));
</script>
