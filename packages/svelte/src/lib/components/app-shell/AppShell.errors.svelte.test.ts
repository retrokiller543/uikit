// What throws an `AppShell:` error once the shell renders.
import type { ComponentProps } from 'svelte';
import { expect, test } from 'vitest';
import { render } from 'vitest-browser-svelte';
import AppShellStrictTestHost from './AppShellStrictTestHost.svelte';
import { Shell } from '../../test/app-shell-shell.js';

type Fault = ComponentProps<typeof AppShellStrictTestHost>['fault'];

test('a shell with every required part renders', async () => {
	await render(AppShellStrictTestHost, {});

	expect(document.querySelector('[data-region="header"]')).toHaveTextContent('Header');
	expect(document.querySelector('[data-area="tools"]')).toHaveTextContent('Tools');
});

test.each<[string, Fault, RegExp]>([
	['a required region is missing', 'header', /^AppShell: required region "header" is missing/],
	[
		'a required area is missing',
		'tools',
		/^AppShell: required area "tools" of region "aside" is missing/
	],
	[
		'an Area is outside its Region',
		'area-outside',
		/^AppShell: Area "tools" must be inside the Region "aside"/
	],
	['a Region is outside its Root', 'region-outside', /^AppShell: Region "header" must be inside/],
	[
		'a region cannot render a declared edge',
		'edge',
		/^AppShell: region "sidebar" cannot render the edge "start": give it a "start" or "end" snippet, or children/
	],
	['a shell with modes and no responsive has no mode', 'mode', /^AppShell: Root needs a mode/],
	['a region is rendered twice', 'twice', /^AppShell: region "header" is rendered twice/]
])('throws when %s', async (_, fault, message) => {
	await expect(render(AppShellStrictTestHost, { fault })).rejects.toThrow(message);
});

test('a Trigger for a region that is not openable throws on click', async () => {
	await render(AppShellStrictTestHost, { fault: 'not-openable' });

	const button = document.querySelector<HTMLButtonElement>('button')!;
	const error = await new Promise<unknown>((resolve) => {
		window.addEventListener('error', (event) => (event.preventDefault(), resolve(event.error)), {
			once: true
		});
		button.dispatchEvent(new MouseEvent('click'));
	}).catch((error: unknown) => error);

	expect(String(error)).toMatch(/AppShell: region "header" is not openable/);
});

test('use() outside a Root throws', () => {
	expect(() => Shell.use()).toThrow();
});
