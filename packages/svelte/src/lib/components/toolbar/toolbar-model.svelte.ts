import { validateIds } from '../../utils/ids.js';
import { RovingModel } from '../../utils/roving.svelte.js';
import type { ToolbarItem, ToolbarOrientation } from './types.js';

type ToolbarModelOptions<Item extends ToolbarItem> = {
	items: () => readonly Item[];
	orientation: () => ToolbarOrientation;
};

/**
 * The tab stop and the focus of a toolbar, over the items it is given. Exactly one enabled, visible
 * item is the tab stop: the last one focused, kept by id while `items` changes, else the nearest
 * enabled one to where it was. Keys and moves are the {@link RovingModel}'s.
 */
export class ToolbarModel<Item extends ToolbarItem> {
	/** The items that are rendered: every one that is not hidden. */
	readonly visible: readonly Item[];
	readonly roving: RovingModel<Item>;
	/** Id of the item that is in the tab order, if any item is enabled. */
	readonly tabStop: Item['id'] | undefined;

	#current = $state.raw<Item['id']>();
	/** Position of the last settled tab stop: where a fallback is looked for. Not reactive. */
	#lastIndex = 0;
	#inside = false;
	#owed = false;
	#root: HTMLElement | undefined;

	constructor(options: ToolbarModelOptions<Item>) {
		const items = $derived(validateIds(options.items(), 'Toolbar item'));

		this.visible = $derived(items.filter((item) => !item.hidden));
		this.roving = new RovingModel({
			items: () => this.visible,
			isEnabled: ToolbarModel.isEnabled,
			orientation: options.orientation
		});
		this.tabStop = $derived.by(() => {
			const current = this.visible.find((item) => item.id === this.#current);

			return current && ToolbarModel.isEnabled(current)
				? current.id
				: this.roving.nearestEnabled(this.#lastIndex)?.id;
		});
	}

	/** Whether the item can take focus and run. */
	static isEnabled(item: ToolbarItem): boolean {
		return !item.disabled && !item.loading;
	}

	/** An item got focus: it becomes the tab stop, if it is enabled. */
	focused(item: Item): void {
		if (ToolbarModel.isEnabled(item)) this.#current = item.id;
	}

	/** Registers the element of an item; if focus is owed to it, it gets the focus now. Returns the cleanup. */
	register(id: Item['id'], element: HTMLElement): () => void {
		const cleanup = this.roving.register(id, element);

		if (this.#owed && id === this.tabStop && ToolbarModel.#unclaimed()) {
			this.#owed = false;
			this.roving.focus(id);
		}

		return cleanup;
	}

	static #unclaimed(): boolean {
		return !document.activeElement || document.activeElement === document.body;
	}

	/** Records where the tab stop settled, so a later fallback starts from its index. Call it from an effect. */
	settle(): void {
		const index = this.visible.findIndex((item) => item.id === this.tabStop);

		if (index >= 0) this.#lastIndex = index;
	}

	/**
	 * Follows whether focus is inside `root`, with listeners on it. A blur to nowhere is only settled
	 * once the current task is over: removing the focused item blurs it too, and then the focus is
	 * still owed to the nearest item. Returns the cleanup.
	 */
	track(root: HTMLElement): () => void {
		this.#root = root;

		const focusin = () => (this.#inside = true);
		const focusout = (event: FocusEvent) => {
			if (event.relatedTarget instanceof Node) {
				if (root.contains(event.relatedTarget)) return;
				this.#inside = false;
				this.#owed = false;

				return;
			}

			queueMicrotask(() => (this.#inside = root.contains(document.activeElement)));
		};

		const outside = (event: FocusEvent) => {
			if (event.target instanceof Node && root.contains(event.target)) return;
			this.#owed = false;
			this.#inside = false;
		};

		root.ownerDocument.addEventListener('focusin', outside);
		root.addEventListener('focusin', focusin);
		root.addEventListener('focusout', focusout);

		return () => {
			root.ownerDocument.removeEventListener('focusin', outside);
			root.removeEventListener('focusin', focusin);
			root.removeEventListener('focusout', focusout);
			this.#root = undefined;
		};
	}

	/**
	 * Gives focus to the tab stop when the toolbar held it and lost it with the item that had it,
	 * which was removed or disabled. An update while focus is elsewhere takes nothing.
	 */
	restore(): void {
		const root = this.#root;
		const active = document.activeElement;
		const lost = ToolbarModel.#unclaimed() || (active as HTMLElement).matches(':disabled');

		if (!this.#inside || !lost || !root) return;

		if (this.tabStop === undefined) this.#inside = root.contains(active);
		else if (this.roving.element(this.tabStop)) this.roving.focus(this.tabStop);
		else this.#owed = true;
	}
}
