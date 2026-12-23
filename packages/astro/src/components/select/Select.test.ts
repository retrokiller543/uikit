import { expectContract } from '@tosic/uikit-contract/testing';
import { expect, test } from 'vitest';
import { expectForwarded } from '../../test/expect.js';
import { render, renderRoot } from '../../test/render.js';
import { texts } from '../../test/text.js';
import { Select } from './index.js';

const options = [
	{ value: 'sek', label: 'Swedish krona' },
	{ label: 'Euro area', options: [{ value: 'eur', label: 'Euro' }] },
	{ value: 'old', label: 'Retired', disabled: true }
];

/** The select, its options and the values of those the server selected. */
async function renderSelect(props: Record<string, unknown> = {}) {
	const select = await renderRoot(Select, { props: { options, ...props } });
	const items = [...select.querySelectorAll('option')];
	const selected = items
		.filter((item) => item.hasAttribute('selected'))
		.map((item) => item.getAttribute('value'));

	return { select, items, selected };
}

test('renders a native select with options and option groups', async () => {
	const { select, items, selected } = await renderSelect({ name: 'currency' });
	const group = select.querySelector('optgroup')!;

	expect(select.localName).toBe('select');
	expect(select.getAttribute('name')).toBe('currency');
	expect(items.map((item) => item.getAttribute('value'))).toEqual(['sek', 'eur', 'old']);
	expect(texts(items)).toEqual(['Swedish krona', 'Euro', 'Retired']);
	expect(items.map((item) => item.hasAttribute('disabled'))).toEqual([false, false, true]);
	expect(group.getAttribute('label')).toBe('Euro area');
	expect(group.hasAttribute('disabled')).toBe(false);
	expect(selected).toEqual([]);
	expectContract(select, 'select');
});

test('disables a whole option group', async () => {
	const { select } = await renderSelect({
		options: [{ label: 'Closed', disabled: true, options: [{ value: 'a', label: 'A' }] }]
	});

	expect(select.querySelector('optgroup')!.hasAttribute('disabled')).toBe(true);
});

test.each(['eur', 'old'])('selects the option holding the value %s', async (value) => {
	const { select, selected } = await renderSelect({ value, placeholder: 'Pick one' });

	expect(selected).toEqual([value]);
	expect(select.hasAttribute('value')).toBe(false);
});

test.each([undefined, '', 'gbp'])('selects the placeholder for the value %o', async (value) => {
	const { select, items, selected } = await renderSelect({ value, placeholder: 'Pick one' });

	expect(selected).toEqual(['']);
	expect(texts([items[0]])).toEqual(['Pick one']);
	expect(items[0].hasAttribute('data-ui-select-placeholder')).toBe(true);
	expect(items[0].hasAttribute('disabled')).toBe(false);
	expect(select.hasAttribute('data-placeholder')).toBe(false);
	expectContract(select, 'select');
});

test('disables the placeholder of a required select and keeps it selected', async () => {
	const { select, items, selected } = await renderSelect({
		placeholder: 'Pick one',
		required: true
	});

	expect(select.hasAttribute('required')).toBe(true);
	expect(items[0].hasAttribute('disabled')).toBe(true);
	expect(selected).toEqual(['']);
});

test('keeps a placeholder of empty text', async () => {
	const { items } = await renderSelect({ placeholder: '' });

	expect(items).toHaveLength(4);
});

test('renders an empty list of options', async () => {
	const { select, items } = await renderSelect({ options: [] });

	expect(items).toHaveLength(0);
	expectContract(select, 'select');
});

test('throws for options written between its tags', async () => {
	const slots = { default: '<option value="sek">Swedish krona</option>' };

	await expect(render(Select, { props: { options }, slots })).rejects.toThrow(
		'Select: pass the choices as "options", not between its tags.'
	);
});

test('forwards class and attributes to the select and leaves slot out', async () => {
	await expectForwarded(Select, { props: { options } });
});
