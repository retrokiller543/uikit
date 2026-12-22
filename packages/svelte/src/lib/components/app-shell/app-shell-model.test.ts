import { expect, test } from 'vitest';
import { AppShellModel } from './app-shell-model.svelte.js';

const model = new AppShellModel(
	{
		definition: { main: 'content', regions: { content: {} } },
		root: {},
		region: {}
	},
	{ id: () => 'shell', mode: () => undefined, layouts: () => undefined, onopenchange: () => {} }
);

test('region, area and drawer ids stay distinct when names contain the separator', () => {
	const ids = [
		model.regionElementId('side-panel'),
		model.regionElementId('side'),
		model.areaElementId('side', 'panel'),
		model.areaElementId('side-panel', 'tools'),
		model.areaElementId('side', 'panel-tools'),
		model.regionElementId('side_2d_panel'),
		model.drawerElementId('side'),
		model.regionElementId('side-drawer')
	];

	expect(new Set(ids).size).toBe(ids.length);
	expect(ids.filter((id) => /\s/.test(id))).toEqual([]);
});
