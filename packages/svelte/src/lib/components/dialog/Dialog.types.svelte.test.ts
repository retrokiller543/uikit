import { expect, test } from 'vitest';
import type { DialogProps } from './types.js';

test('title and body are required, and role and labelling belong to the component', () => {
	const snippet = (() => {}) as never;
	const base = { title: 'Edit', body: snippet };

	const minimal: DialogProps = base;
	const full: DialogProps = { ...base, description: 'Text', footer: snippet, size: 'large' };
	// @ts-expect-error `title` is required
	const untitled: DialogProps = { body: snippet };
	// @ts-expect-error `body` is required
	const empty: DialogProps = { title: 'Edit' };
	// @ts-expect-error the role is the native dialog role
	const role: DialogProps = { ...base, role: 'alertdialog' };
	// @ts-expect-error the title names the dialog
	const named: DialogProps = { ...base, 'aria-label': 'Other' };

	expect([minimal, full, untitled, empty, role, named]).toHaveLength(6);
});
