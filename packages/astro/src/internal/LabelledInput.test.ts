import { expect, test } from 'vitest';
import { Checkbox } from '../components/checkbox/index.js';
import { Switch } from '../components/switch/index.js';
import { renderRoot } from '../test/render.js';

test.each([
	['Checkbox', Checkbox],
	['Switch', Switch]
])('%s derives the id of its description from its own id', async (_, component) => {
	const root = await renderRoot(component, {
		props: { id: 'mine', label: 'Accept', description: 'Needed.' }
	});

	expect(root.querySelector('input')?.getAttribute('aria-describedby')).toBe('mine-description');
	expect(root.querySelector('span')?.id).toBe('mine-description');
});
