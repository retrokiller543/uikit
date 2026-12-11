import { CollectionError } from './errors.js';
import type { CriterionScalar, CriterionValue } from './types.js';

/** The kind of a criterion. */
export type CriterionKind = 'search' | 'select' | 'boolean' | 'range' | 'custom';

/** One choice of a select criterion. */
export type CriterionOption<Value extends CriterionScalar = CriterionScalar> = {
	/** The value the option stands for. */
	value: Value;
	/** The text to show for it. */
	label: string;
};

/** An inclusive numeric range. A missing side is open. */
export type RangeValue = {
	/** The smallest accepted value. */
	min?: number;
	/** The largest accepted value. */
	max?: number;
};

/** Reads one value out of an item. */
export type Accessor<Item, Value> = (item: Item) => Value;

/** A criterion: its default, when it is active, how it matches an item and how it maps to a URL. */
export type CriterionDefinition<
	Item,
	Value extends CriterionValue,
	Kind extends CriterionKind = CriterionKind
> = {
	/** The kind of criterion. */
	kind: Kind;
	/** The text to show for it. */
	label: string;
	/** The value when nothing is set. */
	defaultValue: Value;
	/** Whether a select holds several values. */
	multiple?: boolean;
	/** The choices of a select. */
	options?: readonly CriterionOption[];
	/** Whether the value narrows the collection. */
	active(value: Value): boolean;
	/** Whether the item passes the value. */
	match(item: Item, value: Value): boolean;
	/** Maps the value to URL parameter values. */
	encode?(value: Value): string[];
	/** Maps URL parameter values back to a value, or `undefined` when they are invalid. */
	decode?(values: readonly string[]): Value | undefined;
};

/** Criterion definitions by id. */
export type CriterionDefinitions<Item> = Record<string, CriterionDefinition<Item, CriterionValue>>;

/** The value type of every criterion in a set of definitions. */
export type CriteriaValues<Definitions> = {
	-readonly [Id in keyof Definitions]: Definitions[Id] extends CriterionDefinition<any, infer Value>
		? Value
		: never;
};

/** An active criterion as plain values. */
export type ActiveCriterion = {
	/** The criterion id. */
	id: string;
	/** The kind of criterion. */
	kind: CriterionKind;
	/** The text to show for it. */
	label: string;
	/** The current value. */
	value: CriterionValue;
};

/** The options every select criterion takes. */
type SelectOptions<Item, Value extends CriterionScalar> = {
	label: string;
	value: Accessor<Item, Value | readonly Value[] | null | undefined>;
	options: readonly CriterionOption<Value>[];
	match?: (itemValue: Value, selected: Value) => boolean;
};

/** Reads the text, or texts, a search looks through. */
type TextAccessor<Item> = Accessor<Item, string | readonly string[] | null | undefined>;

/** A case-insensitive substring search over one or more accessors. */
export function searchCriterion<Item>(options: {
	label: string;
	value: TextAccessor<Item> | readonly TextAccessor<Item>[];
	normalize?: (text: string) => string;
}): CriterionDefinition<Item, string, 'search'> {
	const normalize = options.normalize ?? defaultNormalize;
	const accessors: readonly TextAccessor<Item>[] =
		typeof options.value === 'function' ? [options.value] : options.value;

	return {
		kind: 'search',
		label: options.label,
		defaultValue: '',
		active: (value) => normalize(value) !== '',
		match: (item, value) => {
			const needle = normalize(value);

			return accessors.some((accessor) =>
				textsOf(accessor(item)).some((text) => normalize(text).includes(needle))
			);
		},
		encode: (value) => (value ? [value] : []),
		decode: (values) => values[0]
	};
}

/** A choice of one option. Its item accessor may return an array that matches by intersection. */
export function selectCriterion<Item, Value extends CriterionScalar>(
	options: SelectOptions<Item, Value> & { multiple?: false }
): CriterionDefinition<Item, Value | null, 'select'>;
/** A choice of several options, matched when any selected value matches. */
export function selectCriterion<Item, Value extends CriterionScalar>(
	options: SelectOptions<Item, Value> & { multiple: true }
): CriterionDefinition<Item, Value[], 'select'>;
export function selectCriterion<Item, Value extends CriterionScalar>(
	options: SelectOptions<Item, Value> & { multiple?: boolean }
):
	CriterionDefinition<Item, Value | null, 'select'> | CriterionDefinition<Item, Value[], 'select'> {
	assertDistinctOptions(options.options);

	return options.multiple === true ? multipleSelect(options) : singleSelect(options);
}

/** A yes or no filter. `null` means any. */
export function booleanCriterion<Item>(options: {
	label: string;
	value: Accessor<Item, boolean | null | undefined>;
}): CriterionDefinition<Item, boolean | null, 'boolean'> {
	return {
		kind: 'boolean',
		label: options.label,
		defaultValue: null,
		active: (value) => value !== null,
		match: (item, value) => value === null || options.value(item) === value,
		encode: (value) => (value === null ? [] : [value ? 'true' : 'false']),
		decode: (values) => {
			if (values[0] === 'true') {
				return true;
			}

			if (values[0] === 'false') {
				return false;
			}

			return undefined;
		}
	};
}

/** An inclusive numeric range over one accessor. */
export function rangeCriterion<Item>(options: {
	label: string;
	value: Accessor<Item, number | null | undefined>;
}): CriterionDefinition<Item, RangeValue, 'range'> {
	const isActive = (value: RangeValue): boolean =>
		Number.isFinite(value.min) || Number.isFinite(value.max);

	return {
		kind: 'range',
		label: options.label,
		defaultValue: {},
		active: isActive,
		match: (item, value) => {
			const itemValue = options.value(item);

			if (!isActive(value)) {
				return true;
			}

			if (typeof itemValue !== 'number') {
				return false;
			}

			return (
				(!Number.isFinite(value.min) || itemValue >= (value.min as number)) &&
				(!Number.isFinite(value.max) || itemValue <= (value.max as number))
			);
		},
		encode: (value) =>
			isActive(value) ? [`${numberText(value.min)}..${numberText(value.max)}`] : [],
		decode: (values) => {
			const sides = (values[0] ?? '').split('..');
			const [min, max] = sides.map(finiteNumber);

			if (sides.length !== 2 || (min === undefined && max === undefined)) {
				return undefined;
			}

			return {
				...(min !== undefined && { min }),
				...(max !== undefined && { max })
			};
		}
	};
}

/** A criterion with caller-defined matching. */
export function customCriterion<Item, Value extends CriterionValue>(options: {
	label: string;
	defaultValue: Value;
	match: (item: Item, value: Value) => boolean;
	active?: (value: Value) => boolean;
	options?: readonly CriterionOption[];
	encode?: (value: Value) => string[];
	decode?: (values: readonly string[]) => Value | undefined;
}): CriterionDefinition<Item, Value, 'custom'> {
	const defaultValue = options.defaultValue;

	return {
		kind: 'custom',
		label: options.label,
		defaultValue,
		match: options.match,
		active: options.active ?? ((value: Value) => !sameValue(value, defaultValue)),
		options: options.options,
		encode: options.encode,
		decode: options.decode
	};
}

/** Whether the item passes every active criterion. */
export function matchesCriteria<Item>(
	item: Item,
	definitions: CriterionDefinitions<Item>,
	values: Record<string, CriterionValue>
): boolean {
	return Object.keys(definitions).every((id) => {
		const definition = definitions[id];
		const value = valueFor(definition.defaultValue, ownValue(values, id));

		return !definition.active(value) || definition.match(item, value);
	});
}

/** The active criteria as plain values, in definition order. */
export function activeCriteria(
	definitions: CriterionDefinitions<unknown>,
	values: Record<string, CriterionValue>
): ActiveCriterion[] {
	return Object.keys(definitions).flatMap((id): ActiveCriterion[] => {
		const definition = definitions[id];
		const value = valueFor(definition.defaultValue, ownValue(values, id));

		if (!definition.active(value)) {
			return [];
		}

		return [{ id, kind: definition.kind, label: definition.label, value }];
	});
}

/** Structural equality: arrays by index, objects by own keys in any order, `undefined` members ignored. */
function sameValue(a: unknown, b: unknown): boolean {
	if (Array.isArray(a) || Array.isArray(b)) {
		return (
			Array.isArray(a) &&
			Array.isArray(b) &&
			a.length === b.length &&
			a.every((member, index) => sameValue(member, b[index]))
		);
	}

	if (typeof a === 'object' && typeof b === 'object' && a !== null && b !== null) {
		const keys = new Set([...Object.keys(a), ...Object.keys(b)]);

		return [...keys].every((key) =>
			sameValue((a as Record<string, unknown>)[key], (b as Record<string, unknown>)[key])
		);
	}

	return Object.is(a, b);
}

function defaultNormalize(text: string): string {
	return text.trim().toLocaleLowerCase();
}

function textsOf(value: string | readonly string[] | null | undefined): string[] {
	if (value === null || value === undefined) {
		return [];
	}

	return typeof value === 'string' ? [value] : [...value];
}

function scalarsOf<Value extends CriterionScalar>(
	value: Value | readonly Value[] | null | undefined
): Value[] {
	if (value === null || value === undefined) {
		return [];
	}

	return Array.isArray(value) ? [...value] : [value as Value];
}

function selectMatcher<Item, Value extends CriterionScalar>(
	options: Pick<SelectOptions<Item, Value>, 'value' | 'match'>
): (item: Item, selected: Value) => boolean {
	const match = options.match ?? ((itemValue: Value, selected: Value) => itemValue === selected);

	return (item, selected) =>
		scalarsOf(options.value(item)).some((itemValue) => match(itemValue, selected));
}

function assertDistinctOptions(choices: readonly CriterionOption[]): void {
	const texts = new Set<string>();

	for (const choice of choices) {
		const text = String(choice.value);

		if (texts.has(text)) {
			throw new CollectionError(
				'ambiguous-option',
				`Select options share the text "${text}", so a URL cannot tell them apart.`
			);
		}

		texts.add(text);
	}
}

function pickOptions<Value extends CriterionScalar>(
	choices: readonly CriterionOption<Value>[],
	values: readonly string[]
): CriterionOption<Value>[] {
	return choices.filter((choice) => values.includes(String(choice.value)));
}

function singleSelect<Item, Value extends CriterionScalar>(
	options: SelectOptions<Item, Value>
): CriterionDefinition<Item, Value | null, 'select'> {
	const matchOne = selectMatcher(options);

	return {
		kind: 'select',
		label: options.label,
		defaultValue: null,
		options: options.options,
		active: (value) => value !== null,
		match: (item, value) => value !== null && matchOne(item, value),
		encode: (value) => (value === null ? [] : [String(value)]),
		decode: (values) => pickOptions(options.options, values)[0]?.value
	};
}

function multipleSelect<Item, Value extends CriterionScalar>(
	options: SelectOptions<Item, Value>
): CriterionDefinition<Item, Value[], 'select'> {
	const matchOne = selectMatcher(options);

	return {
		kind: 'select',
		label: options.label,
		defaultValue: [],
		multiple: true,
		options: options.options,
		active: (value) => value.length > 0,
		match: (item, value) => value.some((selected) => matchOne(item, selected)),
		encode: (value) => value.map((selected) => String(selected)),
		decode: (values) => {
			const picked = pickOptions(options.options, values).map((choice) => choice.value);

			return picked.length > 0 ? picked : undefined;
		}
	};
}

function ownValue(values: Record<string, CriterionValue>, id: string): CriterionValue | undefined {
	return Object.prototype.hasOwnProperty.call(values, id) ? values[id] : undefined;
}

function valueFor(defaultValue: CriterionValue, value: CriterionValue | undefined): CriterionValue {
	return value === undefined ? defaultValue : value;
}

function numberText(value: number | undefined): string {
	return Number.isFinite(value) ? String(value) : '';
}

function finiteNumber(text: string): number | undefined {
	const parsed = Number(text);

	if (text.trim() === '') {
		return undefined;
	}

	return Number.isFinite(parsed) ? parsed : undefined;
}
