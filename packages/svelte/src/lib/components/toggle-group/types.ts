import type { Snippet } from 'svelte';
import type { HTMLAttributes } from 'svelte/elements';
import type { DataDrivenAuthoring, SelectableItemState } from '../../authoring.js';
import type { AccessibleName } from '../../utils/index.js';

/** One button of a {@link ToggleGroup}. */
export type ToggleGroupOption<Value extends string = string, Data = unknown> = {
	/** Stable, non-empty, unique identity; it is what the group's `value` holds. */
	value: Value;
	/** Visible text of the button, used when no `option` snippet is given. */
	label: string;
	/**
	 * Disables this button alone.
	 * @default false
	 */
	disabled?: boolean;
	/** Consumer data, kept for the `option` snippet and `onvaluechange`. */
	data?: Data;
};

/** What a {@link ToggleGroup}'s `option` snippet receives about the button it renders. */
export type ToggleGroupItemState = Pick<SelectableItemState, 'selected' | 'disabled'>;

/** The native interaction that changed a {@link ToggleGroup}. */
export type ToggleGroupChangeSource = 'pointer' | 'keyboard';

/** The change of a `type="single"` group: the selection is one value or `undefined`. */
export type ToggleGroupSingleChange<Value extends string = string, Data = unknown> = {
	/** The selection after the change. */
	value: Value | undefined;
	/** The selection before the change. */
	previousValue: Value | undefined;
	/** The option whose button was activated. */
	option: ToggleGroupOption<Value, Data>;
	/** The native interaction that changed the selection. */
	source: ToggleGroupChangeSource;
	/** The activated `<button>`. */
	button: HTMLButtonElement;
	/** The click event that pointer or keyboard activation produced. */
	originalEvent: MouseEvent;
};

/** The change of a `type="multiple"` group: the selection is a list of values. */
export type ToggleGroupMultipleChange<Value extends string = string, Data = unknown> = {
	/** The selection after the change. */
	value: readonly Value[];
	/** The selection before the change. */
	previousValue: readonly Value[];
	/** The option whose button was activated. */
	option: ToggleGroupOption<Value, Data>;
	/** The native interaction that changed the selection. */
	source: ToggleGroupChangeSource;
	/** The activated `<button>`. */
	button: HTMLButtonElement;
	/** The click event that pointer or keyboard activation produced. */
	originalEvent: MouseEvent;
};

/** Native `<div>` attributes, minus those the group owns. */
type NativeGroupProps = Omit<
	HTMLAttributes<HTMLDivElement>,
	'children' | 'role' | 'aria-label' | 'aria-labelledby'
>;

/** The data a {@link ToggleGroup} renders. */
type ToggleGroupSource<Value extends string, Data> = {
	/** The buttons, in order. Their `value`s must be non-empty and unique. */
	options: readonly ToggleGroupOption<Value, Data>[];
};

/** How a {@link ToggleGroup} lets a consumer customize its buttons. */
type ToggleGroupTemplates<Value extends string, Data> = {
	/**
	 * Renders one button's contents in place of `option.label`. Keep the accessible name
	 * constant: change only a visual cue with `state`, never the label.
	 */
	option?: Snippet<[ToggleGroupOption<NoInfer<Value>, NoInfer<Data>>, ToggleGroupItemState]>;
};

/** Props every {@link ToggleGroup} takes, however it selects. */
type ToggleGroupBaseProps<Value extends string, Data> = NativeGroupProps &
	DataDrivenAuthoring<ToggleGroupSource<Value, Data>, ToggleGroupTemplates<Value, Data>> & {
		/**
		 * Disables every button and keeps the selection.
		 * @default false
		 */
		disabled?: boolean;
		/**
		 * Visual density, exposed as `data-size`.
		 * @default 'medium'
		 */
		size?: 'small' | 'medium' | 'large';
		/**
		 * Joins the buttons into one segmented control, exposed as `data-segmented`.
		 * @default false
		 */
		segmented?: boolean;
		/**
		 * Lets the buttons share the available width, exposed as `data-full-width`.
		 * @default false
		 */
		fullWidth?: boolean;
	};

/** {@link ToggleGroup} props that select one value, with a bindable `value`. */
export type ToggleGroupSingleControlledProps<
	Value extends string = string,
	Data = unknown
> = ToggleGroupBaseProps<Value, Data> & {
	/** Selects at most one button. */
	type: 'single';
	/**
	 * Once a button is selected, pressing it again does not clear it. Does not select one initially;
	 * set `defaultValue` or `value`.
	 * @default false
	 */
	required?: boolean;
	/** Bindable selected value; `undefined` selects nothing. */
	value?: NoInfer<Value> | undefined;
	/** Not available when `value` is bound. */
	defaultValue?: never;
	/** Called after a button changes the selection. */
	onvaluechange?: (change: ToggleGroupSingleChange<NoInfer<Value>, NoInfer<Data>>) => void;
};

/** {@link ToggleGroup} props that select one value, with an initial `defaultValue`. */
export type ToggleGroupSingleDefaultProps<
	Value extends string = string,
	Data = unknown
> = ToggleGroupBaseProps<Value, Data> & {
	/** Selects at most one button. */
	type: 'single';
	/**
	 * Once a button is selected, pressing it again does not clear it. Does not select one initially;
	 * set `defaultValue` or `value`.
	 * @default false
	 */
	required?: boolean;
	/** Not available when `defaultValue` sets the initial selection. */
	value?: never;
	/** Initial selected value when `value` is not bound. */
	defaultValue?: NoInfer<Value>;
	/** Called after a button changes the selection. */
	onvaluechange?: (change: ToggleGroupSingleChange<NoInfer<Value>, NoInfer<Data>>) => void;
};

/** {@link ToggleGroup} props that select several values, with a bindable `value`. */
export type ToggleGroupMultipleControlledProps<
	Value extends string = string,
	Data = unknown
> = ToggleGroupBaseProps<Value, Data> & {
	/** Selects any number of buttons. */
	type: 'multiple';
	/** Only a `type="single"` group can be required. */
	required?: never;
	/** Bindable selected values. */
	value?: readonly NoInfer<Value>[];
	/** Not available when `value` is bound. */
	defaultValue?: never;
	/** Called after a button changes the selection. */
	onvaluechange?: (change: ToggleGroupMultipleChange<NoInfer<Value>, NoInfer<Data>>) => void;
};

/** {@link ToggleGroup} props that select several values, with an initial `defaultValue`. */
export type ToggleGroupMultipleDefaultProps<
	Value extends string = string,
	Data = unknown
> = ToggleGroupBaseProps<Value, Data> & {
	/** Selects any number of buttons. */
	type: 'multiple';
	/** Only a `type="single"` group can be required. */
	required?: never;
	/** Not available when `defaultValue` sets the initial selection. */
	value?: never;
	/**
	 * Initial selected values when `value` is not bound.
	 * @default []
	 */
	defaultValue?: readonly NoInfer<Value>[];
	/** Called after a button changes the selection. */
	onvaluechange?: (change: ToggleGroupMultipleChange<NoInfer<Value>, NoInfer<Data>>) => void;
};

/**
 * Props of {@link ToggleGroup}: `type` picks single or multiple selection, `options` is the data,
 * and `value` is bound or `defaultValue` set, not both.
 */
export type ToggleGroupProps<Value extends string = string, Data = unknown> = (
	| ToggleGroupSingleControlledProps<Value, Data>
	| ToggleGroupSingleDefaultProps<Value, Data>
	| ToggleGroupMultipleControlledProps<Value, Data>
	| ToggleGroupMultipleDefaultProps<Value, Data>
) &
	AccessibleName;

/** What a button reads from its group: the selection logic, kept apart from the markup. */
export type ToggleGroupModel<Value extends string = string, Data = unknown> = {
	/** Whether the whole group is disabled. */
	readonly disabled: boolean;
	/** Whether the value is part of the selection. */
	isSelected(value: Value): boolean;
	/** Applies a click on the option's button to the selection. */
	select(
		option: ToggleGroupOption<Value, Data>,
		event: MouseEvent,
		button: HTMLButtonElement
	): void;
};
