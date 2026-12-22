import { expect, test } from 'vitest';
import { AppShellModel } from './app-shell-model.svelte.js';

function createModel(id: string): AppShellModel {
	return new AppShellModel(
		{
			definition: { main: 'content', regions: { content: {} } },
			root: {},
			region: {}
		},
		{ id: () => id, mode: () => undefined, layouts: () => undefined, onopenchange: () => {} }
	);
}

const model = createModel('shell');

test('region and area ids stay distinct when names contain the separator', () => {
	const ids = [
		model.regionElementId('side-panel'),
		model.regionElementId('side'),
		model.areaElementId('side', 'panel'),
		model.areaElementId('side-panel', 'tools'),
		model.areaElementId('side', 'panel-tools'),
		model.regionElementId('side_2d_panel'),
		model.areaElementId('region', 'y'),
		createModel('shell-area').regionElementId('y')
	];

	expect(new Set(ids).size).toBe(ids.length);
	expect(ids.filter((id) => /\s/.test(id))).toEqual([]);
});
