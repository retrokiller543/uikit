import { getContext, type Component } from 'svelte';
import AppShellArea from './AppShellArea.svelte';
import AppShellRegion from './AppShellRegion.svelte';
import AppShellRoot from './AppShellRoot.svelte';
import AppShellTrigger from './AppShellTrigger.svelte';
import type { AppShellBinding, AppShellModel } from './app-shell-model.svelte.js';
import type { AppShell, AppShellController, AppShellDefinition } from './types.js';

/** Throws an `AppShell:` error for the first thing in `definition` that does not hold. */
function assertDefinition({ main, regions, modes, responsive }: AppShellDefinition): void {
	const fail = (message: string) => {
		throw new Error(`AppShell: ${message}`);
	};
	const declared = modes ?? ['default'];

	if (!Object.hasOwn(regions, main)) fail(`main names the unknown region "${main}".`);
	if (declared.length === 0 || new Set(declared).size !== declared.length) {
		fail('modes must be a list of unique ids.');
	}
	if (responsive && !declared.includes(responsive.initial)) {
		fail(`the responsive initial mode "${responsive.initial}" is not declared.`);
	}
	for (const mode of Object.keys(responsive?.queries ?? {})) {
		if (!declared.includes(mode)) fail(`the responsive query mode "${mode}" is not declared.`);
	}

	for (const [id, region] of Object.entries(regions)) {
		const areas = region.areas ?? [];

		if (id !== main && !region.edges?.length) fail(`region "${id}" declares no edges.`);
		if (new Set(areas).size !== areas.length) fail(`region "${id}" declares an area twice.`);
		for (const area of region.requiredAreas ?? []) {
			if (!areas.includes(area)) fail(`region "${id}" requires the undeclared area "${area}".`);
		}
		if (region.defaultOpen !== undefined && !region.openable) {
			fail(`region "${id}" sets defaultOpen but is not openable.`);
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
 * Throws an `AppShell:` error for a definition that does not hold: an unknown `main`, a region
 * other than `main` without edges, a responsive mode that is not declared, or an area declared twice.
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
 */
export function defineAppShell<const Definition extends AppShellDefinition>(
	definition: Definition
): AppShell<Definition> {
	assertDefinition(definition);

	const frozen = Object.freeze(definition);
	const binding: AppShellBinding = { definition: frozen, root: {}, region: {} };

	function use(): AppShellController<Definition> {
		const model = getContext<AppShellModel | undefined>(binding.root);

		if (!model) throw new Error('AppShell: use() must run in a component below its Root.');

		return {
			get mode() {
				return model.mode as AppShellController<Definition>['mode'];
			},
			isOpen: (region) => model.isOpen(region),
			open: (region) => model.setOpen(region, true, 'controller'),
			close: (region) => model.setOpen(region, false, 'controller'),
			toggle: (region) => model.setOpen(region, !model.isOpen(region), 'controller')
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
