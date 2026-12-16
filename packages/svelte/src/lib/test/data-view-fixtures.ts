// Shared by the DataView reorder tests; excluded from the package.
import type { render } from 'vitest-browser-svelte';
import { userEvent } from 'vitest/browser';
import { accountCollection, accounts } from './collection-fixtures.svelte.js';
import { sortableMarkup } from './sortable-fixtures.js';

export const ignore = ['data-testid', 'data-layout-seen', 'data-extra', ...sortableMarkup];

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

export async function moveDown(screen: Screen, name: string) {
	handleElement(screen, name).focus();
	await userEvent.keyboard(' {ArrowDown} ');
}
