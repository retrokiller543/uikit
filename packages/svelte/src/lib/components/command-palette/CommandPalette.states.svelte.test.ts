import { expect, test } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { expectContract } from '../../test/contract.js';
import CommandPaletteTestHost from './CommandPaletteTestHost.svelte';

const ignore = ['data-testid'];

async function open(props: Record<string, unknown> = {}) {
	const screen = await render(CommandPaletteTestHost, props);

	await screen.getByRole('button', { name: 'Open palette' }).click();

	return screen;
}

test('announces the default empty text politely when nothing matches', async () => {
	const screen = await open();

	await screen.getByRole('combobox').fill('zzz');

	const status = screen.getByRole('dialog').getByRole('status');

	await expect.element(status).toHaveTextContent('No commands found.');
	await expect.element(status).toHaveAttribute('aria-live', 'polite');
	await expect.element(status).toHaveAttribute('aria-atomic', 'true');
	await expect.element(screen.getByRole('option')).not.toBeInTheDocument();
	expectContract(screen.getByRole('dialog').element(), 'command-palette', { ignore });
});

test('the empty snippet replaces the default text', async () => {
	const screen = await open({ withEmpty: true });

	await screen.getByRole('combobox').fill('zzz');
	await expect
		.element(screen.getByRole('dialog').getByRole('status'))
		.toHaveTextContent('Nothing here');
});

test('the empty text goes away once something matches', async () => {
	const screen = await open();

	await screen.getByRole('combobox').fill('zzz');
	await screen.getByRole('combobox').fill('theme');
	await expect.element(screen.getByRole('dialog').getByRole('status')).toHaveTextContent('');
});

test('loading replaces the commands with an announced loading text', async () => {
	const screen = await open({ loading: true });
	const status = screen.getByRole('dialog').getByRole('status');

	await expect.element(status).toHaveTextContent('Loading commands');
	await expect.element(status).toHaveAttribute('aria-live', 'polite');
	await expect.element(screen.getByRole('option')).not.toBeInTheDocument();
	await expect.element(screen.getByRole('combobox')).not.toHaveAttribute('aria-activedescendant');
	expectContract(screen.getByRole('dialog').element(), 'command-palette', { ignore });
});

test('loading clears the active option and the first one returns when it ends', async () => {
	const screen = await open();
	const field = screen.getByRole('combobox');

	await expect.element(field).toHaveAttribute('aria-activedescendant');
	expect(document.querySelectorAll('[data-active]')).toHaveLength(1);

	await screen.rerender({ loading: true });
	await expect.element(field).not.toHaveAttribute('aria-activedescendant');
	expect(document.querySelectorAll('[data-active]')).toHaveLength(0);

	await screen.rerender({ loading: false });
	await expect.element(field).toHaveAttribute('aria-activedescendant');
	expect(document.querySelectorAll('[data-active]')).toHaveLength(1);
	expect(document.querySelector('[data-active]')?.textContent).toContain('Search transactions');
});

test('every text comes from labels, and a label left out keeps its default', async () => {
	const screen = await open({
		labels: {
			title: 'Befehle',
			search: 'Befehle suchen',
			placeholder: 'Befehl eingeben',
			list: 'Alle Befehle',
			empty: 'Nichts gefunden'
		}
	});

	await expect.element(screen.getByRole('dialog', { name: 'Befehle' })).toBeVisible();
	await expect
		.element(screen.getByRole('combobox', { name: 'Befehle suchen' }))
		.toHaveAttribute('placeholder', 'Befehl eingeben');
	await expect.element(screen.getByRole('listbox', { name: 'Alle Befehle' })).toBeVisible();
	await screen.getByRole('combobox').fill('zzz');
	await expect
		.element(screen.getByRole('dialog').getByRole('status'))
		.toHaveTextContent('Nichts gefunden');
});

test('the loading label is used while loading', async () => {
	const screen = await open({ loading: true, labels: { loading: 'Lade' } });

	await expect.element(screen.getByRole('dialog').getByRole('status')).toHaveTextContent('Lade');
});

test('an empty id throws', async () => {
	await expect(
		render(CommandPaletteTestHost, { items: [{ id: ' ', label: 'Blank' }] })
	).rejects.toThrow('Command 0 needs a non-empty id.');
});

test('a duplicate id throws', async () => {
	await expect(
		render(CommandPaletteTestHost, {
			items: [
				{ id: 'a', label: 'One' },
				{ id: 'a', label: 'Two' }
			]
		})
	).rejects.toThrow('Command id "a" is not unique.');
});
