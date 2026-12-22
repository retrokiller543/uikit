import { expect, test } from 'vitest';
import { defineAppShell } from './defineAppShell.js';
import { AppShellError, type AppShellErrorCode } from './errors.js';
import type { AppShellDefinition } from './types.js';

const valid = {
	main: 'content',
	regions: {
		content: {},
		header: { edges: ['top'] },
		sidebar: { edges: ['start'], areas: ['nav', 'tools'], requiredAreas: ['nav'], openable: true }
	},
	modes: ['wide', 'narrow'],
	responsive: { initial: 'narrow', queries: { wide: '(min-width: 60rem)' } }
} as const satisfies AppShellDefinition;

test('returns the components, the controller and the frozen definition', () => {
	const shell = defineAppShell(valid);

	expect(Object.keys(shell)).toEqual(['Root', 'Region', 'Area', 'Trigger', 'use', 'definition']);
	for (const component of [shell.Root, shell.Region, shell.Area, shell.Trigger, shell.use]) {
		expect(component).toBeTypeOf('function');
	}

	expect(shell.definition).toBe(valid);
	expect(Object.isFrozen(shell.definition)).toBe(true);
});

test('a definition without modes or responsive is valid', () => {
	expect(() =>
		defineAppShell({ main: 'content', regions: { content: {}, header: { edges: ['top'] } } })
	).not.toThrow();
});

test.each<[string, AppShellDefinition, AppShellErrorCode, string]>([
	[
		'an unknown main',
		{ ...valid, main: 'body' },
		'unknown-main',
		'AppShell: main names the unknown region "body".'
	],
	[
		'a region other than main without edges',
		{ ...valid, regions: { ...valid.regions, footer: {} } },
		'no-edges',
		'AppShell: region "footer" declares no edges.'
	],
	[
		'a region with an empty list of edges',
		{ ...valid, regions: { ...valid.regions, footer: { edges: [] } } },
		'no-edges',
		'AppShell: region "footer" declares no edges.'
	],
	[
		'an initial mode that is not declared',
		{ ...valid, responsive: { initial: 'tiny', queries: {} } },
		'undeclared-mode',
		'AppShell: the responsive initial mode "tiny" is not declared.'
	],
	[
		'a query mode that is not declared',
		{ ...valid, responsive: { initial: 'wide', queries: { tiny: '(max-width: 10rem)' } } },
		'undeclared-mode',
		'AppShell: the responsive query mode "tiny" is not declared.'
	],
	[
		'an initial mode without modes, other than default',
		{ main: 'content', regions: { content: {} }, responsive: { initial: 'wide', queries: {} } },
		'undeclared-mode',
		'AppShell: the responsive initial mode "wide" is not declared.'
	],
	[
		'an area declared twice',
		{ ...valid, regions: { ...valid.regions, header: { edges: ['top'], areas: ['a', 'b', 'a'] } } },
		'duplicate-area',
		'AppShell: region "header" declares an area twice.'
	],
	[
		'a required area that is not declared',
		{ ...valid, regions: { ...valid.regions, header: { edges: ['top'], requiredAreas: ['a'] } } },
		'undeclared-area',
		'AppShell: region "header" requires the undeclared area "a".'
	],
	[
		'defaultOpen on a region that is not openable',
		{ ...valid, regions: { ...valid.regions, header: { edges: ['top'], defaultOpen: true } } },
		'invalid-default-open',
		'AppShell: region "header" sets defaultOpen but is not openable.'
	],
	[
		'a mode declared twice',
		{ ...valid, modes: ['wide', 'narrow', 'wide'] },
		'invalid-modes',
		'AppShell: modes must be a list of unique ids.'
	],
	[
		'no modes',
		{ ...valid, modes: [] },
		'invalid-modes',
		'AppShell: modes must be a list of unique ids.'
	]
])('throws for %s', (_, definition, code, message) => {
	let thrown: unknown;

	try {
		defineAppShell(definition);
	} catch (error) {
		thrown = error;
	}

	expect(thrown).toBeInstanceOf(AppShellError);
	expect(thrown).toMatchObject({ name: 'AppShellError', code, message });
});
