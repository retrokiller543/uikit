// Shared by the DataView reorder tests; excluded from the package.
import type { PointerType } from '@tosic/uikit-core/attachments';
import type { render } from 'vitest-browser-svelte';
import { userEvent } from 'vitest/browser';
import { accountCollection, accounts } from './collection-fixtures.svelte.js';
import { centre, firePointer } from './sortable-fixtures.js';

export const ignore = [
	'data-testid',
	'data-layout-seen',
	'data-extra',
	'data-sortable-id',
	'data-ui-sortable-zone',
	'data-ui-sortable-visual',
	'data-ui-sortable-item',
	'data-ui-sortable-handle',
	'data-ui-sortable-has-handle',
	'data-ui-sortable-live',
	'data-ui-draggable',
	'data-ui-drag-handle'
];

export type Screen = Awaited<ReturnType<typeof render>>;

export const view = (screen: Screen) => screen.getByTestId('view').element();
export const items = (screen: Screen) => [
	...view(screen).querySelectorAll('[data-ui-data-view-item]')
];
export const names = (screen: Screen) =>
	items(screen).map((item) => item.querySelector('label')?.textContent?.trim());
export const handle = (screen: Screen, name: string) =>
	screen.getByRole('button', { name: `Reorder ${name}` });
export const handleElement = (screen: Screen, name: string) =>
	handle(screen, name).element() as HTMLElement;
export const live = (screen: Screen) => view(screen).querySelector('[data-ui-sortable-live]')!;
export const threeAccounts = () =>
	accountCollection({ kind: 'local', items: () => accounts }, { pageSize: 3 });
export const itemLabel = (account: { name: string }) => account.name;

/** Presses `source`, moves to the right edge of `target`, and releases there unless told not to. */
export async function drag(
	source: Element,
	target: Element,
	options: { release?: boolean; type?: PointerType } = {}
) {
	const { release = true, type = 'mouse' } = options;
	const end = { x: target.getBoundingClientRect().right - 2, y: centre(target).y };

	firePointer(source, 'pointerdown', centre(source), type);
	firePointer(source, 'pointermove', end, type);

	if (release) firePointer(source, 'pointerup', end, type);

	await Promise.resolve();
}

export async function moveDown(screen: Screen, name: string) {
	handleElement(screen, name).focus();
	await userEvent.keyboard(' {ArrowDown} ');
}
