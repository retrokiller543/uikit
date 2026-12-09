import { onDestroy, tick, untrack } from 'svelte';
import type { Attachment } from 'svelte/attachments';
import { ListboxModel } from './listbox.svelte.js';
import type { ComboboxChangeSource, ComboboxOption } from './types.js';

/** What a {@link ComboboxCore} reads. Every member is read lazily, so it stays reactive. */
export type ComboboxCoreConfig<Option extends ComboboxOption> = {
	/** Id of the listbox; option ids derive from it. */
	id: string;
	options: () => readonly Option[];
	/** Narrows the options shown, or `undefined` to show them all. */
	filter: () => ((option: Option) => boolean) | undefined;
	isSelected: (value: string) => boolean;
	open: () => boolean | undefined;
	setOpen: (open: boolean) => void;
	disabled: () => boolean;
	/** Whether opening, however it happens, makes the selected option active (a button does). */
	placeOnOpen: () => boolean;
};

/**
 * What a combobox's selection does when the user acts on the listbox or the text field. Each
 * selection mode implements it; the trigger behaviours call it without knowing the mode.
 */
export interface ComboboxSelection<Option extends ComboboxOption> {
	/** The text an editable field shows while the user is not typing. */
	readonly committedText: string;
	/** What a button shows as the value; `undefined` shows the placeholder. */
	readonly display: string | undefined;
	isSelected(value: string): boolean;
	/** The user chose `option` in the listbox. */
	pick(option: Option, source: ComboboxChangeSource): void;
	/** Enter or Space on the open listbox of a button. */
	pickActive(): void;
	/** Tab or Alt+ArrowUp leave the open listbox of a button. */
	leave(): void;
	/** A second Escape emptied the text field. */
	clear(): void;
	/**
	 * The typed text is the value: Enter, Tab or blur with `allowCustomValue`. `option` is the option
	 * whose label the text matches exactly, and `text` is then its value.
	 */
	commitText(text: string | undefined, option?: Option): void;
	/** Backspace in an empty text field; returns whether a value was removed. */
	removeLast?(): boolean;
	/**
	 * Set when several values are selected. They change only on an explicit choice, so leaving the
	 * field (Tab after the arrow keys, or blur on text that matches a label) chooses nothing.
	 */
	readonly multiple?: boolean;
}

/**
 * The part of a combobox every mode shares: whether the listbox is shown, opening it on a chosen
 * option, the listbox model, naming the listbox after the field's label, closing on a press
 * outside, and telling the form about a change. Construct it while a component initializes.
 * Internal.
 */
export class ComboboxCore<Option extends ComboboxOption> {
	readonly #config: ComboboxCoreConfig<Option>;
	readonly listbox: ListboxModel<Option>;
	/** The element with `role="combobox"`: the button or the text field. */
	trigger = $state<HTMLButtonElement | HTMLInputElement>();
	/** The `role="listbox"` element. */
	popup: HTMLElement | undefined;
	/** The form input that carries the value, its validity and the reset. */
	carrier: HTMLInputElement | undefined;
	/** The text of the field's labels, which also names the listbox. */
	label = $state<string>();
	#placed = false;

	/** Whether the listbox is shown. Nothing to show is not an expanded popup, whatever `open` says. */
	readonly expanded: boolean = $derived.by(
		() =>
			Boolean(this.#config.open()) && !this.#config.disabled() && this.listbox.options.length > 0
	);

	/** Whether `open` asks for the listbox, shown or not: it stays hidden while no option matches. */
	get requested(): boolean {
		return Boolean(this.#config.open());
	}

	constructor(config: ComboboxCoreConfig<Option>) {
		this.#config = config;
		this.listbox = new ListboxModel<Option>({
			id: config.id,
			options: config.options,
			filter: config.filter,
			isSelected: config.isSelected
		});

		onDestroy(() => this.listbox.destroy());
	}

	/**
	 * Registers the open placement and disabled effects. Call it during component init, once the
	 * selection and the mode handler exist: `$effect.pre` runs at once and reads the options filter.
	 */
	connect(): void {
		// Runs for every way the listbox opens, a bound `open` included: names it from the label as
		// it is now and, when `show()` did not, places the active option the same way.
		const config = this.#config;
		$effect.pre(() => {
			if (!this.expanded) {
				this.#placed = false;
				return;
			}
			untrack(() => {
				if (!this.#placed && config.placeOnOpen()) this.listbox.selectedOrFirst();
				this.#placed = true;
				this.label = this.trigger && labelText(this.trigger);
			});
		});

		$effect(() => {
			if (config.disabled() && config.open()) config.setOpen(false);
		});
	}

	readonly captureTrigger: Attachment<HTMLButtonElement | HTMLInputElement> = (element) => {
		this.trigger = element;
	};

	readonly capturePopup: Attachment<HTMLElement> = (element) => {
		this.popup = element;
	};

	readonly captureCarrier: Attachment<HTMLInputElement> = (element) => {
		this.carrier = element;
	};

	/** Opens the listbox after `place` chose the active option. */
	show(place: () => void): void {
		place();
		this.#placed = true;
		this.#config.setOpen(true);
		this.reveal();
	}

	close(): void {
		this.#config.setOpen(false);
	}

	/** Scrolls the active option into view once it rendered. */
	reveal(): void {
		void tick().then(() => {
			const activeId = this.listbox.activeId;
			if (activeId)
				this.trigger?.ownerDocument.getElementById(activeId)?.scrollIntoView({ block: 'nearest' });
		});
	}

	/** Fires bubbling `input` and `change` events from the form input once the value rendered. */
	notifyForm(): void {
		void tick().then(() => {
			this.carrier?.dispatchEvent(new Event('input', { bubbles: true }));
			this.carrier?.dispatchEvent(new Event('change', { bubbles: true }));
		});
	}

	// A label forwards its click to the trigger, which toggles the listbox itself. Pressing it must
	// neither count as outside nor take focus away, or the forwarded click would reopen it.
	pressLabel(event: MouseEvent): void {
		if (this.expanded && this.#inLabel(event.target)) event.preventDefault();
	}

	pressOutside(event: PointerEvent): void {
		if (!this.expanded || !(event.target instanceof Node)) return;
		if (this.trigger?.contains(event.target) || this.popup?.contains(event.target)) return;
		if (!this.#inLabel(event.target)) this.close();
	}

	#inLabel(target: EventTarget | null): boolean {
		return (
			target instanceof Node && [...(this.trigger?.labels ?? [])].some((l) => l.contains(target))
		);
	}
}

// A `<label for>` names the field only, so the listbox copies its text.
function labelText(element: HTMLButtonElement | HTMLInputElement): string | undefined {
	const labels = [...(element.labels ?? [])].map((label) => label.textContent?.trim());

	return labels.filter(Boolean).join(' ') || undefined;
}
