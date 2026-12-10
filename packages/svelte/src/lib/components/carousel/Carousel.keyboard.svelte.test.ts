import { expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { userEvent } from 'vitest/browser';
import CarouselTestHost from './CarouselTestHost.svelte';

type Screen = Awaited<ReturnType<typeof render>>;

const value = (screen: Screen) => screen.getByTestId('value');

test('arrow keys, Home and End move the selection from inside the carousel', async () => {
	const onchange = vi.fn();
	const screen = await render(CarouselTestHost, { onchange });
	const next = screen.getByRole('button', { name: 'Next slide' });

	// A disabled button loses focus, so the keys go through an indicator, which never does.
	(screen.getByRole('button', { name: 'Slide 1 of 3' }).element() as HTMLElement).focus();
	await userEvent.keyboard('{ArrowRight}');
	await expect.element(value(screen)).toHaveTextContent('cliffs');
	expect(onchange).toHaveBeenLastCalledWith(
		expect.objectContaining({
			source: 'keyboard',
			value: 'cliffs',
			originalEvent: expect.any(KeyboardEvent)
		})
	);
	await userEvent.keyboard('{End}');
	await expect.element(value(screen)).toHaveTextContent('forest');
	await expect.element(next).toBeDisabled();
	await userEvent.keyboard('{Home}');
	await expect.element(value(screen)).toHaveTextContent('harbor');
	await userEvent.keyboard('{ArrowLeft}');
	await expect.element(value(screen)).toHaveTextContent('harbor');
});

test('arrow keys wrap only with loop', async () => {
	const screen = await render(CarouselTestHost, { loop: true });

	(screen.getByRole('button', { name: 'Next slide' }).element() as HTMLElement).focus();
	await userEvent.keyboard('{ArrowLeft}');
	await expect.element(value(screen)).toHaveTextContent('forest');
	await userEvent.keyboard('{ArrowRight}');
	await expect.element(value(screen)).toHaveTextContent('harbor');
});

test('arrow keys swap in a right-to-left carousel', async () => {
	const screen = await render(CarouselTestHost, { dir: 'rtl' });

	(screen.getByRole('button', { name: 'Next slide' }).element() as HTMLElement).focus();
	await userEvent.keyboard('{ArrowLeft}');
	await expect.element(value(screen)).toHaveTextContent('cliffs');
	await userEvent.keyboard('{ArrowRight}');
	await expect.element(value(screen)).toHaveTextContent('harbor');
});

test('keys typed in an editable control inside a slide are left alone', async () => {
	const screen = await render(CarouselTestHost, { withItem: true });
	const note = screen.getByRole('textbox', { name: 'Note harbor' });

	(note.element() as HTMLElement).focus();
	await userEvent.keyboard('{ArrowRight}{End}');
	await expect.element(value(screen)).toHaveTextContent('harbor');

	(screen.getByRole('button', { name: 'Pin harbor' }).element() as HTMLElement).focus();
	await userEvent.keyboard('{ArrowRight}');
	await expect.element(value(screen)).toHaveTextContent('cliffs');
});
