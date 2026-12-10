import { expect, test } from 'vitest';
import type { SheetProps } from './types.js';

test('title and body are required and side takes the four edges', () => {
	const snippet = (() => {}) as never;
	const base = { title: 'Menu', body: snippet };

	const minimal: SheetProps = base;
	const top: SheetProps = { ...base, side: 'top', size: 'full' };
	// @ts-expect-error `title` is required
	const untitled: SheetProps = { body: snippet };
	// @ts-expect-error `body` is required
	const empty: SheetProps = { title: 'Menu' };
	// @ts-expect-error `left` is not a logical side
	const left: SheetProps = { ...base, side: 'left' };
	// @ts-expect-error the role is the native dialog role
	const role: SheetProps = { ...base, role: 'alertdialog' };

	expect([minimal, top, untitled, empty, left, role]).toHaveLength(6);
});
