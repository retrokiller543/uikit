import { expect, test, vi } from 'vitest';
import { AppShellModel, type ModelOptions } from './app-shell-model.svelte.js';
import { AppShellError } from './errors.js';
import type { AppShellDefinition, AppShellPresentation } from './types.js';

const definition: AppShellDefinition = {
	main: 'content',
	regions: {
		content: {},
		header: { edges: ['top'] },
		panel: { edges: ['start'], openable: true }
	}
};

function createModel(options: Partial<ModelOptions> = {}): AppShellModel {
	return new AppShellModel(
		{ definition, root: {}, region: {} },
		{
			id: () => 'shell',
			mode: () => undefined,
			layouts: () => undefined,
			setLayout: () => {},
			transition: () => true,
			onopenchange: () => {},
			...options
		}
	);
}

/** A model whose registered `panel` is docked at the start in the given presentation. */
function dockedPanel(presentation: AppShellPresentation, visible?: boolean): AppShellModel {
	const model = createModel({
		layouts: () => ({ default: [{ region: 'panel', edge: 'start', presentation }] })
	});

	model.registerRegion({ id: 'panel', visible });

	return model;
}

test('region, area and drawer ids stay distinct when names contain the separator', () => {
	const model = createModel();
	const ids = [
		model.regionElementId('side-panel'),
		model.regionElementId('side'),
		model.areaElementId('side', 'panel'),
		model.areaElementId('side-panel', 'tools'),
		model.areaElementId('side', 'panel-tools'),
		model.regionElementId('side_2d_panel'),
		model.drawerElementId('side'),
		model.regionElementId('side-drawer'),
		model.areaElementId('region', 'y'),
		createModel({ id: () => 'shell-area' }).regionElementId('y')
	];

	expect(new Set(ids).size).toBe(ids.length);
	expect(ids.filter((id) => /\s/.test(id))).toEqual([]);
});

test('a region that is not placed has no expanded state', () => {
	const model = createModel();

	model.registerRegion({ id: 'panel' });
	model.setOpen('panel', true, 'controller');

	expect(model.expanded('panel')).toBeUndefined();
	expect(model.expanded('unknown')).toBeUndefined();
});

test.each(['inline', 'stack', 'hidden', 'custom'] as const)(
	'a region in the %s presentation has no expanded state',
	(presentation) => {
		const model = dockedPanel(presentation);

		expect(model.expanded('panel')).toBeUndefined();
		model.setOpen('panel', true, 'controller');
		expect(model.expanded('panel')).toBeUndefined();
	}
);

test.each(['collapsible', 'drawer'] as const)(
	'a %s region is expanded while it is open',
	(presentation) => {
		const model = dockedPanel(presentation);

		expect(model.expanded('panel')).toBe(false);
		model.setOpen('panel', true, 'controller');
		expect(model.expanded('panel')).toBe(true);
		model.setOpen('panel', false, 'controller');
		expect(model.expanded('panel')).toBe(false);
	}
);

test.each(['collapsible', 'drawer'] as const)(
	'a %s region hidden by visible is not expanded while open',
	(presentation) => {
		const model = dockedPanel(presentation, false);

		model.setOpen('panel', true, 'controller');

		expect(model.expanded('panel')).toBe(false);
	}
);

test.each([undefined, 'ignore'] as const)(
	'open controls of a region that is not openable do nothing with notOpenable %s',
	(notOpenable) => {
		const onopenchange = vi.fn();
		const controls = createModel({ onopenchange }).openControls('header', 'trigger', notOpenable);

		controls.openRegion();
		controls.closeRegion();
		controls.toggle();

		expect(controls.open).toBe(true);
		expect(onopenchange).not.toHaveBeenCalled();
	}
);

test.each(['openRegion', 'closeRegion', 'toggle'] as const)(
	'%s of a region that is not openable throws with notOpenable throw',
	(action) => {
		const onopenchange = vi.fn();
		const controls = createModel({ onopenchange }).openControls('header', 'trigger', 'throw');
		const call = () => controls[action]();

		expect(call).toThrow(AppShellError);
		expect(call).toThrow(expect.objectContaining({ code: 'not-openable' }));
		expect(onopenchange).not.toHaveBeenCalled();
	}
);

test.each(['ignore', 'throw'] as const)(
	'open controls change an openable region and report their source with notOpenable %s',
	(notOpenable) => {
		const onopenchange = vi.fn();
		const controls = createModel({ onopenchange }).openControls('panel', 'trigger', notOpenable);
		const expectChange = (open: boolean) => {
			expect(controls.open).toBe(open);
			expect(onopenchange).toHaveBeenLastCalledWith({
				region: 'panel',
				open,
				source: 'trigger'
			});
		};

		controls.openRegion();
		expectChange(true);
		controls.closeRegion();
		expectChange(false);
		controls.toggle();
		expectChange(true);
		controls.toggle();
		expectChange(false);
		expect(onopenchange).toHaveBeenCalledTimes(4);
	}
);
