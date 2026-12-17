import type { ComboboxOption, ComboboxOptionState } from './types.js';

const TYPEAHEAD_RESET_MS = 500;

/** What a {@link ListboxModel} reads. Every member is read lazily, so it stays reactive. */
export type ListboxConfig<Option extends ComboboxOption> = {
	/** Id of the listbox; option ids derive from it. */
	id: string;
	/** Every option, in order. */
	options: () => readonly Option[];
	/** Narrows the options shown, or `undefined` to show them all. */
	filter?: () => ((option: Option) => boolean) | undefined;
	/** Whether a value is part of the selection. */
	isSelected: (value: string) => boolean;
	/** Whether a single step past either end continues at the other end. @default false */
	wrap?: boolean;
};

/**
 * The behaviour of a combobox's listbox: the options it shows, the active option and its id for
 * `aria-activedescendant`, the filtered view, keyboard movement and typeahead. It is derived from data alone; options
 * never register themselves, so rendering them cannot write back into the model. The active
 * option is held by value, so it survives options changing around it. Internal.
 */
export class ListboxModel<Option extends ComboboxOption = ComboboxOption> {
	readonly #config: ListboxConfig<Option>;
	#activeValue = $state<string>();
	#search = '';
	#searchTimer: ReturnType<typeof setTimeout> | undefined;

	/** The options shown, in order: every option, or the ones the filter keeps. */
	readonly options: readonly Option[] = $derived.by(() => {
		const all = this.#config.options();
		const keep = this.#config.filter?.();

		return keep ? all.filter(keep) : all;
	});
	/** Position of every option in the unfiltered list, which its id derives from. */
	readonly #positions: ReadonlyMap<string, number> = $derived.by(
		() => new Map(this.#config.options().map((option, index) => [option.value, index]))
	);
	/** Index of the active option in `options`, or -1. A disabled option is never active. */
	readonly activeIndex: number = $derived(
		this.options.findIndex((option) => option.value === this.#activeValue && !option.disabled)
	);

	constructor(config: ListboxConfig<Option>) {
		this.#config = config;
	}

	/** Id of the listbox element. */
	get id(): string {
		return this.#config.id;
	}

	/** Id of the active option's element, for `aria-activedescendant`. */
	get activeId(): string | undefined {
		return this.active && this.optionId(this.active);
	}

	/** The active option, if any. */
	get active(): Option | undefined {
		return this.options[this.activeIndex];
	}

	/** Whether a typeahead search is in progress, so a space belongs to it. */
	get searching(): boolean {
		return this.#search !== '';
	}

	/** Id of an option's element. It comes from the option's place among all options, so filtering never changes it. */
	optionId(option: Option): string {
		return `${this.#config.id}-option-${this.#positions.get(option.value)}`;
	}

	/** What an option's snippet receives. */
	state(option: Option): ComboboxOptionState {
		const disabled = Boolean(option.disabled);

		return {
			active: !disabled && option.value === this.#activeValue,
			disabled,
			selected: this.#config.isSelected(option.value)
		};
	}

	/** Makes the option with `value` active, unless it is missing or disabled. */
	activate(value: string): void {
		const option = this.options.find((candidate) => candidate.value === value);

		if (option && !option.disabled) this.#activeValue = value;
	}

	/** Leaves no option active. */
	deactivate(): void {
		this.#activeValue = undefined;
	}

	/** Makes the first enabled option active. */
	first(): void {
		this.#activateFrom(0, 1);
	}

	/** Makes the last enabled option active. */
	last(): void {
		this.#activateFrom(this.options.length - 1, -1);
	}

	/** Makes the first selected enabled option active, or else the first enabled one. */
	selectedOrFirst(): void {
		if (!this.#activateSelected()) this.first();
	}

	/** Makes the first selected enabled option active, or else the last enabled one. */
	selectedOrLast(): void {
		if (!this.#activateSelected()) this.last();
	}

	/**
	 * Moves the active option to the last enabled one within `|step|` positions forward (positive) or
	 * back, counting disabled options in the distance and stopping at the ends, or, with `wrap`, a
	 * single step that has no enabled option left continues at the other end. Without an active
	 * option it starts at the matching end.
	 */
	move(step: number): void {
		const start = this.activeIndex;

		if (start < 0) return step > 0 ? this.first() : this.last();

		const direction = Math.sign(step);
		let target = start;

		for (
			let index = start + direction;
			index >= 0 && index < this.options.length;
			index += direction
		) {
			if (this.options[index].disabled) continue;
			target = index;
			if (Math.abs(index - start) >= Math.abs(step)) break;
		}

		if (target === start && this.#config.wrap && Math.abs(step) === 1) {
			return direction > 0 ? this.first() : this.last();
		}

		this.#activeValue = this.options[target].value;
	}

	/**
	 * Adds a typed character to the search and activates the next enabled option whose label or
	 * keywords start with it. Typing one character repeatedly cycles through the options starting
	 * with it. The search clears after a pause. Returns whether an option matched.
	 */
	typeahead(character: string): boolean {
		clearTimeout(this.#searchTimer);
		this.#search += character.toLocaleLowerCase();
		this.#searchTimer = setTimeout(() => (this.#search = ''), TYPEAHEAD_RESET_MS);

		const search = this.#search;
		const find = (prefix: string, from: number) => {
			const start = Math.max(0, from);
			const ordered = [...this.options.slice(start), ...this.options.slice(0, start)];

			return ordered.find(
				(option) =>
					!option.disabled &&
					terms(option).some((term) => term.toLocaleLowerCase().startsWith(prefix))
			);
		};
		const next = this.activeIndex + 1;
		const repeated = [...search].every((letter) => letter === search[0]);
		// A longer search may still match the active option; a single character moves past it.
		const match =
			find(search, search.length > 1 ? this.activeIndex : next) ??
			(repeated ? find(search[0], next) : undefined);

		if (match) this.#activeValue = match.value;

		return match !== undefined;
	}

	/** Stops the typeahead timer. */
	destroy(): void {
		clearTimeout(this.#searchTimer);
		this.#search = '';
	}

	#activateSelected(): boolean {
		const selected = this.options.find(
			(option) => !option.disabled && this.#config.isSelected(option.value)
		);

		if (selected) this.#activeValue = selected.value;

		return selected !== undefined;
	}

	#activateFrom(index: number, direction: 1 | -1): void {
		for (; index >= 0 && index < this.options.length; index += direction) {
			if (!this.options[index].disabled) {
				this.#activeValue = this.options[index].value;
				return;
			}
		}
	}
}

/** The words an option answers to: its label and keywords. */
function terms(option: ComboboxOption): string[] {
	return [option.label, ...(option.keywords ?? [])];
}

/** Whether an option's label or one of its keywords contains `query`, ignoring case. */
export function matchesQuery(option: ComboboxOption, query: string): boolean {
	const needle = query.trim().toLocaleLowerCase();

	return terms(option).some((term) => term.toLocaleLowerCase().includes(needle));
}
