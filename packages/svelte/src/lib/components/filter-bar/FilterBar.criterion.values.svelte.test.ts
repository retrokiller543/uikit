import type { ComponentProps } from 'svelte';
import { expect, test } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { readJson } from '../../test/readJson.js';
import FilterBarCriterionHost from './FilterBarCriterionHost.svelte';

type Props = ComponentProps<typeof FilterBarCriterionHost>;

/** Renders a chip whose criterion starts at a value, and opens its panel by the name it should have. */
async function openAt(id: Props['id'], name: string, value?: unknown) {
	const initial = value === undefined ? undefined : { [id]: value };
	const screen = await render(FilterBarCriterionHost, { id, initial });
	const button = (text: string) => screen.getByRole('button', { name: text, exact: true });

	await button(name).click();

	return {
		screen,
		button,
		pressed: (text: string) => button(text).element().getAttribute('aria-pressed'),
		current: () => readJson(screen, 'criteria')[id]
	};
}

test('Any puts a criterion back to a default that is not null', async () => {
	const { screen, button, current } = await openAt('level', 'Level: High', 1);

	await button('Any').click();

	expect(current()).toBe(0);
	await expect.element(button('Level: Any')).toBeVisible();
	await expect.element(screen.getByRole('button', { name: 'Clear Level' })).not.toBeInTheDocument();
});

test('Any is pressed, not the option, while the default is one of the options', async () => {
	const { pressed } = await openAt('level', 'Level: Any');

	expect(pressed('Any')).toBe('true');
	expect(pressed('Basic')).toBe('false');
	expect(pressed('High')).toBe('false');
});

test('a value that no option has is named by the chip, and Any is not pressed', async () => {
	const { screen, pressed } = await openAt('city', 'City: Lund', 'Lund');

	expect(pressed('Any')).toBe('false');
	expect(pressed('Oslo')).toBe('false');
	await expect.element(screen.getByRole('button', { name: 'Clear City' })).toBeVisible();
});

test('several values are all named, also one that no option has', async () => {
	const { screen } = await openAt('tags', 'Tags: Oslo, Lund', ['Oslo', 'Lund']);

	await expect.element(screen.getByRole('checkbox', { name: 'Oslo' })).toBeChecked();
	await expect.element(screen.getByRole('checkbox', { name: 'Malmo' })).not.toBeChecked();
});

test.each([Infinity, null])(
	'a range bound of %s is open in the chip and the panel',
	async (max) => {
		const { screen, current } = await openAt('balance', 'Balance: from 5', { min: 5, max });

		await expect.element(screen.getByRole('spinbutton', { name: 'Max' })).toHaveValue(null);
		await screen.getByRole('spinbutton', { name: 'Min' }).fill('6');

		expect(current()).toEqual({ min: 6 });
	}
);

test('a custom criterion with an array default takes several options and writes an array', async () => {
	const { screen, button, current } = await openAt('groups', 'Groups: Any');

	await screen.getByRole('checkbox', { name: 'Oslo' }).click();
	expect(current()).toEqual(['Oslo']);
	await screen.getByRole('checkbox', { name: 'Malmo' }).click();
	expect(current()).toEqual(['Malmo', 'Oslo']);

	await expect.element(button('Groups: Malmo, Oslo')).toBeVisible();
});
