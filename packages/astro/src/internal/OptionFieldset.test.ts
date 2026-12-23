import { expect, test } from 'vitest';
import { CheckboxGroup } from '../components/checkbox-group/index.js';
import { RadioGroup } from '../components/radio-group/index.js';
import { renderRoot } from '../test/render.js';

const options = [
	{ value: 'usd', label: 'US dollar', description: 'Settles today' },
	{ value: 'gbp', label: 'Pound' }
];

/** The ids of a group's inputs and descriptions, in document order. */
async function renderIds(
	component: Parameters<typeof renderRoot>[0],
	id?: string
): Promise<string[]> {
	const root = await renderRoot(component, { props: { legend: 'Currency', options, id } });

	return [...root.querySelectorAll('[id]:not(fieldset)')].map((element) => element.id);
}

test.each([
	['RadioGroup', RadioGroup, 'radio-group'],
	['CheckboxGroup', CheckboxGroup, 'checkbox-group']
])('%s derives the ids inside it from its own id', async (_, component, name) => {
	const generated = await renderIds(component);
	const base = new RegExp(`^ui-${name}-\\d+(?=-)`).exec(generated[0])?.[0];

	expect(await renderIds(component, 'mine')).toEqual([
		'mine-1-input',
		'mine-1-description',
		'mine-2-input'
	]);
	expect(generated).toEqual([`${base}-1-input`, `${base}-1-description`, `${base}-2-input`]);
});
