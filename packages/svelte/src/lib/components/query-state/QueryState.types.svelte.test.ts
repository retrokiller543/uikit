import { expect, test } from 'vitest';
import type { QueryStateProps } from './types.js';

test('state and label are required and the region role is owned', () => {
	({ state: 'error', label: 'Import', onretry: () => {} }) satisfies QueryStateProps;

	// @ts-expect-error The region needs an accessible name.
	({ state: 'ready' }) satisfies QueryStateProps;
	// @ts-expect-error Only the known states exist.
	({ state: 'loading', label: 'Import' }) satisfies QueryStateProps;
	// @ts-expect-error The region role belongs to the component.
	({ state: 'ready', label: 'Import', role: 'status' }) satisfies QueryStateProps;
	expect(true).toBe(true);
});
