import { expect, test } from 'vitest';
import type { ConfirmDialogProps } from './types.js';

test('requires a consequence and both labels, and never dismisses from the backdrop', () => {
	const base = {
		title: 'Delete?',
		description: 'This is permanent.',
		confirmLabel: 'Delete',
		cancelLabel: 'Keep'
	};

	const ok: ConfirmDialogProps = base;
	// @ts-expect-error the consequence is required
	const undescribed: ConfirmDialogProps = { ...base, description: undefined };
	// @ts-expect-error the cancel label is required
	const noCancel: ConfirmDialogProps = { ...base, cancelLabel: undefined };
	// @ts-expect-error a backdrop click never dismisses a confirmation
	const outside: ConfirmDialogProps = { ...base, closeOnOutside: true };
	// @ts-expect-error the role is fixed
	const role: ConfirmDialogProps = { ...base, role: 'dialog' };

	expect([ok, undescribed, noCancel, outside, role]).toHaveLength(5);
});

test('form and onconfirm are mutually exclusive', () => {
	const base = {
		title: 'Delete?',
		description: 'This is permanent.',
		confirmLabel: 'Delete',
		cancelLabel: 'Keep'
	};

	const handler: ConfirmDialogProps = { ...base, onconfirm: () => {} };
	const form: ConfirmDialogProps = { ...base, form: 'reason' };
	// @ts-expect-error a form submits itself, so `onconfirm` would never run
	const both: ConfirmDialogProps = { ...base, form: 'reason', onconfirm: () => {} };

	expect([handler, form, both]).toHaveLength(3);
});
