import { getContext, untrack, type Component } from 'svelte';
import AppShellArea from './AppShellArea.svelte';
import AppShellRegion from './AppShellRegion.svelte';
import AppShellRoot from './AppShellRoot.svelte';
import AppShellTrigger from './AppShellTrigger.svelte';
import type { AppShellBinding, AppShellModel } from './app-shell-model.svelte.js';
import { AppShellError, type AppShellErrorCode } from './errors.js';
import type { AppShell, AppShellController, AppShellDefinition } from './types.js';

/** Throws an `AppShellError` for the first thing in `definition` that does not hold. */
function assertDefinition({ main, regions, modes, responsive }: AppShellDefinition): void {
	const fail = (code: AppShellErrorCode, message: string) => {
		throw new AppShellError(code, `AppShell: ${message}`);
	};
	const declared = modes ?? ['default'];

	if (!Object.hasOwn(regions, main)) {
		fail('unknown-main', `main names the unknown region "${main}".`);
	}

	if (declared.length === 0 || new Set(declared).size !== declared.length) {
		fail('invalid-modes', 'modes must be a list of unique ids.');
	}

	if (responsive && !declared.includes(responsive.initial)) {
		fail('undeclared-mode', `the responsive initial mode "${responsive.initial}" is not declared.`);
	}

	for (const mode of Object.keys(responsive?.queries ?? {})) {
		if (!declared.includes(mode)) {
			fail('undeclared-mode', `the responsive query mode "${mode}" is not declared.`);
		}
	}

	for (const [id, region] of Object.entries(regions)) {
		const areas = region.areas ?? [];

		if (id !== main && !region.edges?.length) fail('no-edges', `region "${id}" declares no edges.`);

		if (new Set(areas).size !== areas.length) {
			fail('duplicate-area', `region "${id}" declares an area twice.`);
		}

		for (const area of region.requiredAreas ?? []) {
			if (!areas.includes(area)) {
				fail('undeclared-area', `region "${id}" requires the undeclared area "${area}".`);
			}
		}

		if (region.defaultOpen !== undefined && !region.openable) {
			fail('invalid-default-open', `region "${id}" sets defaultOpen but is not openable.`);
		}
	}
}

/** The component with `__shell` added to its props, which stay the reactive object Svelte passes. */
function bind<Props extends Record<string, unknown>>(
	component: Component<any>,
	binding: AppShellBinding
): Component<Props> {
	return (internals, props) =>
		component(
			internals,
			new Proxy(props, {
				get: (target, key, receiver) =>
					key === '__shell' ? binding : Reflect.get(target, key, receiver)
			})
		);
}

/**
 * Creates the components of one app shell, typed by the ids in its definition: `Root`, `Region`,
 * `Area` and `Trigger`, and `use()` for the controller. The definition names the regions with the
 * edges each may be docked on, its areas and whether it opens and closes, the `main` region that fills
 * what the docked ones leave, and the modes. Root's `layouts` says where the regions are in each mode.
 *
 * **Root** is a CSS grid. Write the shell's Regions in its `children`; each renders nothing where it is
 * written, and Root renders the regions inside its element in reading order: the top docks, the start
 * docks, the main region, the end docks and the bottom docks, then the drawers in the definition's
 * order, since a drawer shows in the top layer. The server's markup is already placed.
 * A region the current layout leaves out is not shown.
 *
 * **Region.** A docked region renders the snippet of the edge it is on, `top`, `bottom`, `start` or
 * `end`, or else the one of the opposite edge, which runs the same way (`top` with `bottom`, `start`
 * with `end`); each receives `{ edge, orientation, presentation, mode, open }`. A `children` snippet
 * replaces them on every edge, and the main region takes only `children`. Every edge the definition
 * declares for a region needs a snippet. In the `custom` presentation, the `custom` snippet renders
 * inside the region's element and receives the content to render once, the open controls and `layout`.
 *
 * **Area** renders where it is written inside its Region's content. Its `presentation` is `inline`,
 * `hidden` or `custom`, for every mode or by mode. The `custom` snippet receives the area's element as
 * `content` to render once, with `region`, `area`, `mode` and the open controls of its region: `open`,
 * `openRegion`, `closeRegion` and `toggle`.
 *
 * **Trigger** renders a control of your own for an openable region: apply `{@attach attachment}` from
 * its snippet to a real button, which toggles the region on click. While the region is docked as
 * `collapsible` or `drawer` in the current layout, the button also carries `aria-controls` and
 * `aria-expanded`, and for a drawer `aria-haspopup="dialog"`; otherwise it has none of them. `modes`
 * limits the modes the trigger renders in.
 *
 * **Drawers.** A dock with `presentation: 'drawer'` shows its region in a modal `<dialog>` pinned to
 * the dock's edge and spanning the other axis, with the dock's `size` across it; it takes no room in
 * the grid. Only an openable region can be a drawer: Root ignores a drawer dock of any other. The
 * dialog follows the region's open state, so the Trigger and the controller open it. It closes on
 * Escape and on a click outside it, returns focus to where it was, and tells `onopenchange` the
 * `source`: `escape`, `outside`, or `native` for a `<form method="dialog">`. Give the Region a
 * `label`, which names the dialog. The drawer also closes, with the source `navigation`,
 * when a link inside it is followed (a plain click that no handler prevented, on a link that opens
 * in the same window and downloads nothing), on `popstate`, and on the Navigation API's `navigate`
 * event where the browser has one; set `closeOnNavigate={false}` on the Region to keep it open. A
 * client-side router that handles link clicks itself closes it through `navigate`; in a browser
 * without the Navigation API, close it from the router's navigation hook with the controller.
 * `visible: false` closes the dialog and keeps the open state. The region's open state is the same
 * in every mode, so a region that is inline in one mode and a drawer in another opens as a drawer
 * when it is open as the mode changes; start it closed (`defaultOpen: false`) for that.
 *
 * **Moving regions.** The controller's `move(region, edge, index?)` docks a region on another edge,
 * or at another place in the list, and `setPresentation(region, presentation)` changes how a docked
 * region is shown. Both change the current mode's layout and write it to `layouts`, so bind it to
 * keep the change; a move the definition does not allow does nothing. A region whose component stays
 * (its snippet serves both edges, or `children` serves all) is only re-placed: it stays mounted, and
 * Root keeps the focus and the scroll offsets inside the shell when the regions change places in the
 * markup. When the component changes (another edge's snippet, or into or out of a drawer, `custom` or
 * the layout), the change runs inside `document.startViewTransition()` where the browser has it, so
 * shared elements can morph; give them a `view-transition-name` in your styles, since the shell sets
 * none. Root's `transition` turns that off with `false`, or takes a function that receives the update
 * and runs it, for instance inside a transition of your own; commands apply in the order they are
 * called, even while such an update waits. After any layout change, the regions' markup follows the
 * reading order above, and a focused element that stays mounted keeps the focus; one that a swap of
 * components removes takes it along, so the focus falls to the body, and the app moves it if needed.
 * An open drawer stays open and modal as the regions move, since Root never moves its element in
 * the markup. An open popover inside a region that changes places closes, since the browser closes
 * a popover that leaves the document.
 *
 * **Markup.** Themes style these attributes; a `class` and other attributes of yours go to the element.
 *
 * - Root: `data-ui-app-shell` and `data-mode`.
 * - Region: `data-ui-app-shell-region`, `data-region`, `data-edge` (`top`, `bottom`, `start` or `end`),
 *   `data-orientation` (`horizontal` or `vertical`), `data-presentation`, `data-main` on the main
 *   region (which has no edge or orientation), `data-open` while an openable region is open,
 *   `data-overlay` while it lies over the main region and `data-scroll` when it owns its scrolling.
 * - Area: `data-ui-app-shell-area`, `data-region`, `data-area`, `data-presentation` and `data-scroll`.
 * - Trigger: `data-ui-app-shell-trigger`.
 * - Drawer: the `<dialog>` carries `data-ui-app-shell-drawer`, `data-region`, `data-edge` and
 *   `data-orientation`, and holds `data-ui-app-shell-drawer-body`, the scrolling part, around the
 *   region's element, whose `data-presentation` is `drawer`.
 *
 * **Errors.** Everything throws an `AppShellError`, whose `message` starts with `AppShell:` and whose
 * `code` says why.
 *
 * - From `defineAppShell`: `unknown-main`, `invalid-modes` (empty or repeated), `undeclared-mode` (in
 *   `responsive`), `no-edges` (a region other than `main`), `duplicate-area`, `undeclared-area` (in
 *   `requiredAreas`) and `invalid-default-open` (`defaultOpen` without `openable`).
 * - While rendering: `missing-mode` (modes without `responsive` or a Root `mode`), `outside-root` (a
 *   Region, Trigger or `use()`), `outside-region` (an Area), `unknown-region`, `duplicate-region`,
 *   `undeclared-area`, `missing-edge` (no snippet for a declared edge) and `missing-label` (a drawer
 *   whose Region has no `label`).
 * - Once Root mounts: `missing-region` (a `required` region) and `missing-area` (a `requiredAreas`
 *   entry of a region the current layout places).
 * - When a Trigger or the controller opens or closes a region that is not openable: `not-openable`.
 *
 * **Keeping the person's layout.** Persistence is the app's. With SvelteKit, write `layouts` to a
 * cookie when it changes and read it in `+layout.server.ts`, so the server renders the stored layout.
 * Keep the default layouts, one per mode, with a version that you change whenever they do, so that a
 * stored layout does not hide a region you added later:
 *
 * ```ts
 * // src/lib/layouts.ts
 * export const layoutsVersion = 1;
 * export const defaultLayouts = { default: [{ region: 'sidebar', edge: 'start' }] };
 * ```
 *
 * In `+layout.server.ts`, use the stored layout of a mode only when the version is yours and it is a
 * list:
 *
 * ```ts
 * import { defaultLayouts, layoutsVersion } from '$lib/layouts';
 *
 * export const load = ({ cookies }) => {
 * 	let stored;
 *
 * 	try {
 * 		stored = JSON.parse(cookies.get('layouts') ?? 'null');
 * 	} catch {
 * 		stored = null;
 * 	}
 *
 * 	const saved = stored?.version === layoutsVersion ? stored.layouts : undefined;
 * 	const layouts = Object.fromEntries(
 * 		Object.entries(defaultLayouts).map(([mode, fallback]) => [
 * 			mode,
 * 			Array.isArray(saved?.[mode]) ? saved[mode] : fallback
 * 		])
 * 	);
 *
 * 	return { layouts };
 * };
 * ```
 *
 * In `+layout.svelte`, start from the loaded layouts and pass them to Root with `bind:layouts`:
 *
 * ```ts
 * import { untrack } from 'svelte';
 * import { layoutsVersion } from '$lib/layouts';
 *
 * let { data, children } = $props();
 * let layouts = $state(untrack(() => data.layouts));
 *
 * $effect(() => {
 * 	const value = encodeURIComponent(JSON.stringify({ version: layoutsVersion, layouts }));
 *
 * 	document.cookie = `layouts=${value}; path=/; max-age=31536000; samesite=lax`;
 * });
 * ```
 *
 * Root ignores docks the definition does not allow, so a stored layout that names a removed region is
 * harmless.
 *
 * @example
 * ```ts
 * const Shell = defineAppShell({
 * 	main: 'content',
 * 	regions: {
 * 		content: {},
 * 		header: { edges: ['top'] },
 * 		sidebar: { edges: ['start', 'top'], openable: true, defaultOpen: true }
 * 	}
 * });
 * ```
 *
 * @example
 * A navigation drawer on narrow screens, for a definition with the modes `wide` and `narrow` and an
 * openable `nav` region:
 *
 * ```svelte
 * <Shell.Root
 * 	layouts={{
 * 		wide: [{ region: 'nav', edge: 'start', size: '16rem' }],
 * 		narrow: [{ region: 'nav', edge: 'start', size: '18rem', presentation: 'drawer' }]
 * 	}}
 * >
 * 	<Shell.Region id="nav" as="nav" label="Navigation">
 * 		{#snippet start()}<a href="/inbox">Inbox</a>{/snippet}
 * 	</Shell.Region>
 * 	<Shell.Trigger for="nav" modes={['narrow']}>
 * 		{#snippet children({ attachment })}<button {@attach attachment}>Menu</button>{/snippet}
 * 	</Shell.Trigger>
 * </Shell.Root>
 * ```
 *
 * @example
 * "Move to …" commands for the `sidebar` of the first example. `use()` reads the shell from the
 * context, so put the commands in a component of their own and render it inside Root:
 *
 * ```svelte
 * <script lang="ts">
 * 	import { Shell } from '$lib/shell';
 *
 * 	const shell = Shell.use();
 * </script>
 *
 * <button type="button" onclick={() => shell.move('sidebar', 'top', 0)}>Move to the top</button>
 * <button type="button" onclick={() => shell.setPresentation('sidebar', 'collapsible')}>
 * 	Make it collapsible
 * </button>
 * ```
 */
export function defineAppShell<const Definition extends AppShellDefinition>(
	definition: Definition
): AppShell<Definition> {
	assertDefinition(definition);

	const frozen = Object.freeze(definition);
	const binding: AppShellBinding = { definition: frozen, root: {}, region: {} };

	function use(): AppShellController<Definition> {
		const model = getContext<AppShellModel | undefined>(binding.root);

		if (!model) {
			throw new AppShellError(
				'outside-root',
				'AppShell: use() must run in a component below its Root.'
			);
		}

		return {
			get mode() {
				return model.mode as AppShellController<Definition>['mode'];
			},
			isOpen: (region) => model.isOpen(region),
			open: (region) => model.setOpen(region, true, 'controller'),
			close: (region) => model.setOpen(region, false, 'controller'),
			toggle: (region) => model.setOpen(region, !untrack(() => model.isOpen(region)), 'controller'),
			move: (region, edge, index) => model.move(region, edge, index),
			setPresentation: (region, presentation) => model.setPresentation(region, presentation)
		};
	}

	return {
		Root: bind(AppShellRoot, binding),
		Region: bind(AppShellRegion, binding),
		Area: bind(AppShellArea, binding),
		Trigger: bind(AppShellTrigger, binding),
		use,
		definition: frozen
	} as AppShell<Definition>;
}
