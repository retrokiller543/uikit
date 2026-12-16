import type { CriterionDefinition, CriterionValue, RangeValue } from '@tosic/uikit-core/collection';

/** A criterion's current value, or its default when the query has none. */
export function criterionValue(
	query: { criteria: Record<string, CriterionValue> },
	id: string,
	definition: CriterionDefinition<any, CriterionValue>
): CriterionValue {
	return query.criteria[id] === undefined ? definition.defaultValue : query.criteria[id];
}

/** The bounds of a range, with every side that does not narrow it as `undefined`. */
export function rangeBounds({ min, max }: RangeValue): RangeValue {
	return {
		min: Number.isFinite(min) ? min : undefined,
		max: Number.isFinite(max) ? max : undefined
	};
}
