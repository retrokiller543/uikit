import { expect, test } from 'vitest';
import type { QueryStateProps } from './types.js';

test('state is required, the name is optional and the region role is owned', () => {
	({ state: 'error', 'aria-label': 'Import', onretry: () => {} }) satisfies QueryStateProps;
	({ state: 'ready', 'aria-labelledby': 'import-title' }) satisfies QueryStateProps;
	({ state: 'ready' }) satisfies QueryStateProps;

	const both = {
		state: 'ready',
		'aria-label': 'Import',
		'aria-labelledby': 'import-title'
	} as const;
	// @ts-expect-error A name is a label or a reference, not both.
	both satisfies QueryStateProps;
	// @ts-expect-error The old label prop is gone: use aria-label.
	({ state: 'ready', label: 'Import' }) satisfies QueryStateProps;
	// @ts-expect-error Only the known states exist.
	({ state: 'loading' }) satisfies QueryStateProps;
	// @ts-expect-error The region role belongs to the component.
	({ state: 'ready', role: 'status' }) satisfies QueryStateProps;
	expect(true).toBe(true);
});
