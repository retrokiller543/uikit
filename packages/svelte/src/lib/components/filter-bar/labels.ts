import type { FilterBarLabels } from './types.js';

/** The English texts and names a FilterBar uses where an app gives none. */
export const defaultLabels: FilterBarLabels = {
	any: 'Any',
	min: 'Min',
	max: 'Max',
	clear: (label) => `Clear ${label}`,
	reset: 'Reset',
	sort: 'Sort by',
	sortDefault: 'Default',
	sortOption: (label, direction) => `${label} (${direction})`,
	results: (total) => (total === 1 ? '1 result' : `${total} results`),
	range: (min, max) =>
		min === undefined ? `up to ${max}` : max === undefined ? `from ${min}` : `${min} to ${max}`,
	value: (label, value) => (value ? `${label}: ${value}` : label)
};
