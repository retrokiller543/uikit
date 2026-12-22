import { flushSync, untrack } from 'svelte';
import type { RegionRegistration } from './app-shell-model.svelte.js';
import { OPPOSITE, sameLayout } from './layout.js';
import type { AppShellDock, AppShellEdge, AppShellLayout, AppShellTransition } from './types.js';

/**
 * The snippet that renders a region's content on `edge`: its `children`, else the snippet of the
 * edge, else the one of the opposite edge, whose content runs the same way. The main region, on no
 * edge, has only `children`.
 */
export function contentOf(props: RegionRegistration, edge: AppShellEdge | undefined) {
	return props.children ?? (edge && (props[edge] ?? props[OPPOSITE[edge]]));
}

/** What wraps a region's content in a dock: nothing when it is not docked, its dialog, its `custom` snippet or its element. */
function wrapperOf(props: RegionRegistration, dock: AppShellDock | undefined) {
	if (!dock) return 'none';

	if (dock.presentation === 'drawer') return 'drawer';

	return dock.presentation === 'custom' && props.custom ? 'custom' : 'element';
}

/**
 * Whether a layout change makes one of the `regions` render other components: it is docked or
 * undocked, its wrapper changes, or its content snippet does. Otherwise a region is only re-placed
 * and stays mounted.
 */
export function swapsComponent(
	regions: Iterable<RegionRegistration>,
	before: AppShellLayout,
	after: AppShellLayout
): boolean {
	return [...regions].some((props) => {
		const from = before.find((dock) => dock.region === props.id);
		const to = after.find((dock) => dock.region === props.id);

		return (
			wrapperOf(props, from) !== wrapperOf(props, to) ||
			(!!from && !!to && contentOf(props, from.edge) !== contentOf(props, to.edge))
		);
	});
}

/**
 * Runs `write`, a change of the layout. When it swaps a region's component, it runs inside
 * `document.startViewTransition()` where the browser has it, flushing the DOM inside the callback,
 * unless `transition` is `false`; a function `transition` gets that update and runs it itself. The
 * browser skips a transition it cannot run, such as one with a duplicate name, and then rejects
 * `ready`; that is ignored, since the update runs all the same.
 */
export function runLayoutChange(
	write: () => void,
	swaps: boolean,
	transition: AppShellTransition
): void {
	const update = () => {
		write();
		flushSync();
	};

	if (!swaps || transition === false) return write();

	if (typeof transition === 'function') return transition(update);

	if (typeof document.startViewTransition !== 'function') return write();

	document.startViewTransition(update).ready.catch(() => {});
}

/** The layout the commands of one mode made last, and how many of their writes are still to run. */
export type PendingLayout = { layout: AppShellDock[]; writes: number };

/** What a layout change reads and writes of one Root. */
export type LayoutTarget = {
	/** The current mode. */
	mode: () => string;
	/** The cleaned layout of a mode. */
	layout: (mode: string) => AppShellDock[];
	/** The registered regions. */
	regions: () => Iterable<RegionRegistration>;
	write: (mode: string, layout: AppShellDock[]) => void;
	/** Root's `transition`. */
	transition: () => AppShellTransition;
	/** Per mode, the layout of the commands whose writes have not all run yet. */
	pending: Map<string, PendingLayout>;
};

/**
 * Writes the current mode's layout as `next` makes it, unless that is none or the same. Commands
 * apply in call order: while a write that `transition` runs later is pending, `next` gets the
 * layout of the last command instead of the written one, and every write, whenever it runs, writes
 * the layout of the last command so far. A swap of components, judged against the rendered layout,
 * runs as `transition` says. All of it is untracked, so an effect that moves a region does not run
 * again on later layout changes and undo them.
 */
export function changeLayout(
	target: LayoutTarget,
	next: (layout: AppShellDock[]) => AppShellDock[] | undefined
): void {
	untrack(() => {
		const mode = target.mode();
		const layout = target.layout(mode);
		const pending = target.pending.get(mode);
		const base = pending?.layout ?? layout;
		const changed = next(base);

		if (!changed || sameLayout(base, changed)) return;

		const entry = pending ?? { layout: changed, writes: 0 };

		entry.layout = changed;
		entry.writes += 1;
		target.pending.set(mode, entry);

		const write = () => {
			entry.writes -= 1;
			if (entry.writes === 0) target.pending.delete(mode);
			if (!sameLayout(target.layout(mode), entry.layout)) target.write(mode, entry.layout);
		};

		runLayoutChange(write, swapsComponent(target.regions(), layout, changed), target.transition());
	});
}

/**
 * Notes what a DOM move of the regions in `root` drops: the focused element and the scroll offsets.
 * Svelte moves a region's element by removing and inserting it, which blurs it and resets its
 * scrolling. The returned function restores both once the move is done, and gives focus back only
 * when the browser dropped it to the body.
 */
export function keepThroughMove(root: HTMLElement): () => void {
	const active = document.activeElement;
	const focused = active instanceof HTMLElement && root.contains(active) ? active : undefined;
	const scrolled = [...root.querySelectorAll('*')]
		.filter((element) => element.scrollTop || element.scrollLeft)
		.map((element) => [element, element.scrollTop, element.scrollLeft] as const);

	return () => {
		const dropped = !document.activeElement || document.activeElement === document.body;

		for (const [element, top, left] of scrolled) {
			if (element.isConnected) element.scrollTo({ top, left, behavior: 'instant' });
		}

		if (focused?.isConnected && dropped) focused.focus({ preventScroll: true });
	};
}
