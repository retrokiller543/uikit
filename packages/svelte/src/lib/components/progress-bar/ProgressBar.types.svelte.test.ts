import { expect, test } from 'vitest';
import type { ProgressBarProps } from './types.js';

const labelled = {
	'aria-label': 'Uploading statements',
	value: 3,
	max: 8,
	id: 'upload-progress',
	class: 'wide'
} satisfies ProgressBarProps;
const referenced = {
	'aria-labelledby': 'upload-label',
	onclick: (_event: MouseEvent) => undefined
} satisfies ProgressBarProps;

// @ts-expect-error ProgressBar requires an accessible name.
({ value: 2 }) satisfies ProgressBarProps;
// @ts-expect-error Accessible name mechanisms are mutually exclusive.
({ 'aria-label': 'Upload', 'aria-labelledby': 'upload-label' }) satisfies ProgressBarProps;
// @ts-expect-error ProgressBar owns its native progress role.
({ 'aria-label': 'Upload', role: 'meter' }) satisfies ProgressBarProps;
// @ts-expect-error ProgressBar derives ARIA value semantics from native attributes.
({ 'aria-label': 'Upload', 'aria-valuenow': 4 }) satisfies ProgressBarProps;

test('accepts one accessible name and native progress values', () => {
	expect(labelled.max).toBe(8);
	expect(referenced['aria-labelledby']).toBe('upload-label');
});
