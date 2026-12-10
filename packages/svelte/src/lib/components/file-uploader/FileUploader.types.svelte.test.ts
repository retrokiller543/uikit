import { expect, test } from 'vitest';
import type { FileUploaderProps } from './types.js';

const full = {
	files: [],
	multiple: true,
	maxFiles: 3,
	fileTypes: { allow: ['image/*'], deny: ['.svg'] },
	validateFile: () => undefined,
	labels: { choose: 'Pick' },
	id: 'uploader',
	'aria-invalid': true,
	class: 'wide',
	onfileschange: (_change) => undefined
} satisfies FileUploaderProps;

// @ts-expect-error validateFile must return a verdict or undefined.
({ validateFile: () => true }) satisfies FileUploaderProps;
// @ts-expect-error labels.remove is a function of the file name.
({ labels: { remove: 'Remove' } }) satisfies FileUploaderProps;

test('accepts the documented props', () => {
	expect(full.multiple).toBe(true);
});
