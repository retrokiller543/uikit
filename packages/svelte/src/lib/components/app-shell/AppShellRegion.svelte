<!--
	@component
	One region of an app shell from `defineAppShell`, written in Root's `children`. It renders nothing
	where it is written: Root renders it where the current mode's layout docks it, and not at all when
	the layout leaves it out. The main region always shows and takes `children`.

	A docked region renders the snippet of the edge it is on, `top`, `bottom`, `start` or `end`, or
	else the one of the opposite edge, which runs the same way; each receives
	`{ edge, orientation, presentation, mode, open }`. A `children` snippet replaces them on every edge.
	A region that cannot render one of the edges its definition declares throws an `AppShell:` error.
	In the `custom` presentation, the `custom` snippet renders inside the region's element and receives
	the content to render once, the open controls and `layout`.

	The consumer's `class` and other attributes go to the region's element, which carries
	`data-ui-app-shell-region`, `data-region`, `data-edge`, `data-orientation` and `data-presentation`,
	`data-main` on the main region, `data-open` while an openable region is open, `data-overlay` while
	it lies over the main region and `data-scroll` when it owns its scrolling.
-->
<script lang="ts">
	import { getContext, onDestroy, untrack } from 'svelte';
	import type {
		AppShellBinding,
		AppShellModel,
		RegionRegistration
	} from './app-shell-model.svelte.js';

	type Props = RegionRegistration & { __shell: AppShellBinding };

	let { __shell, ...props }: Props = $props();

	const OPPOSITE = { top: 'bottom', bottom: 'top', start: 'end', end: 'start' } as const;

	const shell = untrack(() => __shell);
	const id = untrack(() => props.id);
	const model = getContext<AppShellModel | undefined>(shell.root);

	if (!model) throw new Error(`AppShell: Region "${id}" must be inside its Root.`);

	untrack(() => {
		if (props.children) return;

		for (const edge of shell.definition.regions[id]?.edges ?? []) {
			if (!props[edge] && !props[OPPOSITE[edge]]) {
				throw new Error(
					`AppShell: region "${id}" cannot render the edge "${edge}": give it a "${edge}" or "${OPPOSITE[edge]}" snippet, or children.`
				);
			}
		}
	});

	onDestroy(model.registerRegion(untrack(() => props)));
</script>
