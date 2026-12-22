// What throws an `AppShellError` once the shell renders.
import type { ComponentProps } from 'svelte';
import { expect, test } from 'vitest';
import { render } from 'vitest-browser-svelte';
import AppShellControllerTestHost from './AppShellControllerTestHost.svelte';
import AppShellStrictTestHost from './AppShellStrictTestHost.svelte';
import { AppShellError, type AppShellErrorCode } from './errors.js';
import { strictLayouts } from '../../test/app-shell-shell.js';

type Fault = ComponentProps<typeof AppShellStrictTestHost>['fault'];

test('a shell with every required part renders', async () => {
	await render(AppShellStrictTestHost, {});

	expect(document.querySelector('[data-region="header"]')).toHaveTextContent('Header');
	expect(document.querySelector('[data-area="tools"]')).toHaveTextContent('Tools');
});

const [header, , sidebar] = strictLayouts.default;

/** What an error of this code and message looks like. */
const appShellError = (code: AppShellErrorCode, message: RegExp) => ({
	name: 'AppShellError',
	code,
	message: expect.stringMatching(message)
});

test('a required area of a region the layout leaves out is not missed', async () => {
	await render(AppShellStrictTestHost, { fault: 'tools', layouts: { default: [header, sidebar] } });

	expect(document.querySelector('[data-region="header"]')).toHaveTextContent('Header');
	expect(document.querySelector('[data-region="aside"]')).toBeNull();
});

test.each<[string, Fault, AppShellErrorCode, RegExp]>([
	[
		'a required region is missing',
		'header',
		'missing-region',
		/^AppShell: required region "header" is missing/
	],
	[
		'a required area is missing',
		'tools',
		'missing-area',
		/^AppShell: required area "tools" of region "aside" is missing/
	],
	[
		'an Area is outside its Region',
		'area-outside',
		'outside-region',
		/^AppShell: Area "tools" must be inside the Region "aside"/
	],
	[
		'an Area is not declared',
		'undeclared-area',
		'undeclared-area',
		/^AppShell: region "aside" declares no area "menu"/
	],
	[
		'a Region is outside its Root',
		'region-outside',
		'outside-root',
		/^AppShell: Region "header" must be inside/
	],
	[
		'a Trigger is outside its Root',
		'trigger-outside',
		'outside-root',
		/^AppShell: the Trigger for "sidebar" must be inside/
	],
	[
		'a region is not in the definition',
		'unknown-region',
		'unknown-region',
		/^AppShell: unknown region "menu"/
	],
	[
		'a region cannot render a declared edge',
		'edge',
		'missing-edge',
		/^AppShell: region "sidebar" cannot render the edge "start": give it a "start" or "end" snippet, or children/
	],
	[
		'a shell with modes and no responsive has no mode',
		'mode',
		'missing-mode',
		/^AppShell: Root needs a mode/
	],
	[
		'a region is rendered twice',
		'twice',
		'duplicate-region',
		/^AppShell: region "header" is rendered twice/
	]
])('throws when %s', async (_, fault, code, message) => {
	const rendering = render(AppShellStrictTestHost, { fault });

	await expect(rendering).rejects.toBeInstanceOf(AppShellError);
	await expect(rendering).rejects.toMatchObject(appShellError(code, message));
});

test('a Trigger for a region that is not openable throws on click', async () => {
	await render(AppShellStrictTestHost, { fault: 'not-openable' });

	const button = document.querySelector<HTMLButtonElement>('button')!;
	const error = await new Promise<unknown>((resolve) => {
		window.addEventListener('error', (event) => (event.preventDefault(), resolve(event.error)), {
			once: true
		});
		button.dispatchEvent(new MouseEvent('click'));
	});

	expect(error).toBeInstanceOf(AppShellError);
	expect(error).toMatchObject(
		appShellError('not-openable', /^AppShell: region "header" is not openable/)
	);
});

test('use() outside a Root throws', async () => {
	await expect(render(AppShellControllerTestHost)).rejects.toMatchObject(
		appShellError('outside-root', /^AppShell: use\(\) must run/)
	);
});
