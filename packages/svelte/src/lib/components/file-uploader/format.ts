import type { FileRejection } from '@tosic/uikit-core/files';
import type { FileUploaderLabels } from './types.js';

/** A byte count in compact units, such as `12 kB`. */
export function formatBytes(bytes: number): string {
	return new Intl.NumberFormat(undefined, {
		style: 'unit',
		unit: 'byte',
		notation: 'compact',
		unitDisplay: 'narrow'
	}).format(bytes);
}

function reason({ code, limit, reason }: FileRejection): string {
	switch (code) {
		case 'type-denied':
			return 'This file type is denied.';
		case 'type-not-allowed':
			return 'This file type is not allowed.';
		case 'file-too-large':
			return `This file is larger than ${formatBytes(limit ?? 0)}.`;
		case 'too-many-files':
			return limit === 1
				? 'Only one file can be selected.'
				: `At most ${limit} files can be selected.`;
		case 'custom':
			return reason ?? 'This file is not accepted.';
	}
}

const plural = (count: number, noun: string) => `${count} ${noun}${count === 1 ? '' : 's'}`;

/** The English strings, with the choose text following `multiple`. */
export function defaultLabels(multiple: boolean): FileUploaderLabels {
	return {
		choose: multiple ? 'Choose files' : 'Choose file',
		hint: multiple ? 'Drag files here, or choose them.' : 'Drag a file here, or choose it.',
		remove: (name) => `Remove ${name}`,
		list: 'Selected files',
		summary: (count, bytes) => `${plural(count, 'file')}, ${formatBytes(bytes)}`,
		status: (accepted, rejected) =>
			`${plural(accepted, 'file')} accepted${rejected > 0 ? `, ${rejected} rejected` : ''}.`,
		reason
	};
}
