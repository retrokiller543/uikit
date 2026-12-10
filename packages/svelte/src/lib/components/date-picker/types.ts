import type { DateValueAdapter } from '@tosic/uikit-core/date';
import type { HTMLInputAttributes } from 'svelte/elements';

/** The event {@link DatePickerProps.oninput} receives. */
export type DatePickerInputEvent = Event & { currentTarget: HTMLInputElement };

/** The event {@link DatePickerProps.onchange} receives. */
export type DatePickerChangeEvent = Event & { currentTarget: HTMLInputElement };

/** Native input attributes DatePicker takes as they are. */
type DatePickerNativeProps = Omit<
	HTMLInputAttributes,
	'type' | 'children' | 'value' | 'defaultValue' | 'min' | 'max' | 'oninput' | 'onchange'
>;

/** Strings default to the ISO adapter; every other value type needs one. */
type DatePickerAdapterProps<Value> = Value extends string
	? {
			/** Converts `value`, `defaultValue`, `min` and `max`. @default isoDateAdapter */
			adapter?: DateValueAdapter<Value>;
		}
	: {
			/** Converts `value`, `defaultValue`, `min` and `max`. Required for a value that is not a string. */
			adapter: DateValueAdapter<Value>;
		};

/** Props shared by the controlled and default forms. */
type DatePickerBaseProps<Value> = DatePickerNativeProps &
	DatePickerAdapterProps<Value> & {
		/** Inclusive earliest date, in the same representation as `value`. */
		min?: Value;
		/** Inclusive latest date, in the same representation as `value`. */
		max?: Value;
		/** Called after `value` is synced from the input event. */
		oninput?: (event: DatePickerInputEvent) => void;
		/** Called after `value` is synced from the change event. */
		onchange?: (event: DatePickerChangeEvent) => void;
	};

/** A DatePicker whose value the app owns. */
export type DatePickerControlledProps<Value = string> = DatePickerBaseProps<Value> & {
	/** The date, or `undefined` while the input is empty. Bindable; exclusive with `defaultValue`. */
	value?: Value;
	/** Not available with `value`. */
	defaultValue?: never;
};

/** A DatePicker that starts from a date and keeps its own state. */
export type DatePickerDefaultProps<Value = string> = DatePickerBaseProps<Value> & {
	/** Not available with `defaultValue`. */
	value?: never;
	/** The initial date, restored by a form reset. Exclusive with `value`. */
	defaultValue?: Value;
};

/** Props of DatePicker: native input attributes plus a typed date. */
export type DatePickerProps<Value = string> =
	DatePickerControlledProps<Value> | DatePickerDefaultProps<Value>;
