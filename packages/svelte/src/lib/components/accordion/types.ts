import type { Snippet } from 'svelte';
import type { HTMLAttributes } from 'svelte/elements';
import type { DataDrivenAuthoring } from '../../authoring.js';

/** One section of an {@link Accordion}: a header button and the panel it opens. */
export type AccordionItem<Value extends string = string, Data = unknown> = {
	/** Stable, non-empty, unique identity; it is what the accordion's `value` holds. */
	value: Value;
	/** Visible text of the header button, used when no `header` snippet is given. */
	label: string;
	/** Text of the panel, used when no `item` snippet is given. */
	content?: string;
	/**
	 * Disables this header alone. A disabled header is skipped by the arrow keys.
	 * @default false
	 */
	disabled?: boolean;
	/** Consumer data, kept for the snippets and `onvaluechange`. */
	data?: Data;
};

/** What the snippets of an {@link Accordion} receive about the section they render. */
export interface AccordionItemState {
	/** Whether the section's panel is shown. */
	open: boolean;
	/** Whether the section's header is disabled, by itself or by the accordion. */
	disabled: boolean;
}

/** The native interaction that changed an {@link Accordion}. */
export type AccordionChangeSource = 'pointer' | 'keyboard';

/** The change of a single-selection accordion: the open section is one value or `undefined`. */
export type AccordionSingleChange<Value extends string = string, Data = unknown> = {
	/** The open section after the change. */
	value: Value | undefined;
	/** The open section before the change. */
	previousValue: Value | undefined;
	/** The section whose header was activated. */
	item: AccordionItem<Value, Data>;
	/** The native interaction that changed the state. */
	source: AccordionChangeSource;
	/** The activated header `<button>`. */
	button: HTMLButtonElement;
	/** The click event that pointer or keyboard activation produced. */
	originalEvent: MouseEvent;
};

/** The change of a multiple-selection accordion: the open sections are a list of values. */
export type AccordionMultipleChange<Value extends string = string, Data = unknown> = {
	/** The open sections after the change. */
	value: readonly Value[];
	/** The open sections before the change. */
	previousValue: readonly Value[];
	/** The section whose header was activated. */
	item: AccordionItem<Value, Data>;
	/** The native interaction that changed the state. */
	source: AccordionChangeSource;
	/** The activated header `<button>`. */
	button: HTMLButtonElement;
	/** The click event that pointer or keyboard activation produced. */
	originalEvent: MouseEvent;
};

/** Native `<div>` attributes, minus those the accordion owns. They go to the root. */
type NativeRootProps = Omit<HTMLAttributes<HTMLDivElement>, 'children'>;

/** The data an {@link Accordion} renders. */
type AccordionSource<Value extends string, Data> = {
	/** The sections, in order. Their `value`s must be non-empty and unique. */
	items: readonly AccordionItem<Value, Data>[];
};

/** How an {@link Accordion} lets a consumer customize its sections. */
type AccordionTemplates<Value extends string, Data> = {
	/** Renders one panel's contents in place of `item.content`. */
	item?: Snippet<[AccordionItem<NoInfer<Value>, NoInfer<Data>>, AccordionItemState]>;
	/** Renders one header button's contents in place of `item.label`. Keep the accessible name constant. */
	header?: Snippet<[AccordionItem<NoInfer<Value>, NoInfer<Data>>, AccordionItemState]>;
};

/** Props every {@link Accordion} takes, however it selects. */
type AccordionBaseProps<Value extends string, Data> = NativeRootProps &
	DataDrivenAuthoring<AccordionSource<Value, Data>, AccordionTemplates<Value, Data>> & {
		/**
		 * The level of the `<h*>` element around each header button, 1 to 6. Pick the level that fits
		 * the page outline.
		 * @default 3
		 */
		headingLevel?: 1 | 2 | 3 | 4 | 5 | 6;
		/**
		 * Disables every header and keeps the open sections.
		 * @default false
		 */
		disabled?: boolean;
	};

/** {@link Accordion} props that open one section at a time, with a bindable `value`. */
export type AccordionSingleControlledProps<
	Value extends string = string,
	Data = unknown
> = AccordionBaseProps<Value, Data> & {
	/** Opens at most one section. */
	multiple?: false;
	/**
	 * Lets the open section be closed again. Off, the open section's header is `aria-disabled` and
	 * opening another one is the only way to change it.
	 * @default false
	 */
	collapsible?: boolean;
	/** Bindable open section; `undefined` opens none. */
	value?: NoInfer<Value> | undefined;
	/** Not available when `value` is bound. */
	defaultValue?: never;
	/** Called after a header changes the open section. */
	onvaluechange?: (change: AccordionSingleChange<NoInfer<Value>, NoInfer<Data>>) => void;
};

/** {@link Accordion} props that open one section at a time, with an initial `defaultValue`. */
export type AccordionSingleDefaultProps<
	Value extends string = string,
	Data = unknown
> = AccordionBaseProps<Value, Data> & {
	/** Opens at most one section. */
	multiple?: false;
	/**
	 * Lets the open section be closed again. Off, the open section's header is `aria-disabled` and
	 * opening another one is the only way to change it.
	 * @default false
	 */
	collapsible?: boolean;
	/** Not available when `defaultValue` sets the initial section. */
	value?: never;
	/** Initial open section when `value` is not bound. */
	defaultValue?: NoInfer<Value>;
	/** Called after a header changes the open section. */
	onvaluechange?: (change: AccordionSingleChange<NoInfer<Value>, NoInfer<Data>>) => void;
};

/** {@link Accordion} props that open any number of sections, with a bindable `value`. */
export type AccordionMultipleControlledProps<
	Value extends string = string,
	Data = unknown
> = AccordionBaseProps<Value, Data> & {
	/** Opens any number of sections. */
	multiple: true;
	/** Only a single-selection accordion has a `collapsible` setting: here every section can close. */
	collapsible?: never;
	/** Bindable open sections. */
	value?: readonly NoInfer<Value>[];
	/** Not available when `value` is bound. */
	defaultValue?: never;
	/** Called after a header changes the open sections. */
	onvaluechange?: (change: AccordionMultipleChange<NoInfer<Value>, NoInfer<Data>>) => void;
};

/** {@link Accordion} props that open any number of sections, with an initial `defaultValue`. */
export type AccordionMultipleDefaultProps<
	Value extends string = string,
	Data = unknown
> = AccordionBaseProps<Value, Data> & {
	/** Opens any number of sections. */
	multiple: true;
	/** Only a single-selection accordion has a `collapsible` setting: here every section can close. */
	collapsible?: never;
	/** Not available when `defaultValue` sets the initial sections. */
	value?: never;
	/**
	 * Initial open sections when `value` is not bound.
	 * @default []
	 */
	defaultValue?: readonly NoInfer<Value>[];
	/** Called after a header changes the open sections. */
	onvaluechange?: (change: AccordionMultipleChange<NoInfer<Value>, NoInfer<Data>>) => void;
};

/**
 * Props of {@link Accordion}: `multiple` picks one open section or several, `items` is the data, and
 * `value` is bound or `defaultValue` set, not both.
 */
export type AccordionProps<Value extends string = string, Data = unknown> =
	| AccordionSingleControlledProps<Value, Data>
	| AccordionSingleDefaultProps<Value, Data>
	| AccordionMultipleControlledProps<Value, Data>
	| AccordionMultipleDefaultProps<Value, Data>;

/** What a section reads from its accordion: the selection and focus logic, kept apart from the markup. */
export type AccordionModel<Value extends string = string, Data = unknown> = {
	/** Whether the whole accordion is disabled. */
	readonly disabled: boolean;
	/** Whether the section is open. */
	isOpen(value: Value): boolean;
	/** Whether the section is open and cannot be closed, so its header is `aria-disabled`. */
	isLocked(value: Value): boolean;
	/** Applies a click on the section's header to the open sections. */
	toggle(item: AccordionItem<Value, Data>, event: MouseEvent, button: HTMLButtonElement): void;
	/** Marks the header as the one focus is in. */
	activate(value: Value): void;
	/** Registers a header button for arrow-key focus; returns its cleanup. */
	register(value: Value, element: HTMLButtonElement): () => void;
	/** Moves focus for an arrow, Home or End key; returns whether the key was one of them. */
	navigate(key: string): boolean;
};
