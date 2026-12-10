import { expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { expectContract } from '../../test/contract.js';
import { validateCarouselItems } from './carousel-model.svelte.js';
import CarouselTestHost from './CarouselTestHost.svelte';

const ignore = ['data-testid'];

test('renders a labelled region of slides with images, captions and a status, within its contract', async () => {
	const screen = await render(CarouselTestHost);
	const root = screen.getByRole('region', { name: 'Destinations' });
	const slides = screen.getByRole('group', { name: /^Slide \d of 3$/ }).all();

	await expect.element(root).toHaveAttribute('aria-roledescription', 'carousel');
	await expect.element(root).toHaveAttribute('data-slide-count', '3');
	await expect.element(root).toHaveAttribute('data-selected-value', 'harbor');
	await expect.element(root).toHaveClass('custom', { exact: true });
	expect(slides).toHaveLength(3);
	await expect.element(slides[0]).toHaveAttribute('aria-roledescription', 'slide');
	await expect.element(slides[0]).toHaveAttribute('aria-current', 'true');
	await expect.element(slides[1]).not.toHaveAttribute('aria-current');
	await expect.element(slides[0]).toHaveAttribute('data-selected');
	await expect
		.element(screen.getByRole('img', { name: 'Boats in a harbor' }))
		.toHaveAttribute('loading', 'eager');
	await expect
		.element(screen.getByRole('img', { name: 'Cliffs over the sea' }))
		.toHaveAttribute('loading', 'lazy');
	await expect
		.element(screen.getByRole('img', { name: 'Cliffs over the sea' }))
		.toHaveAttribute('decoding', 'async');
	await expect.element(screen.getByText('Harbor')).toBeVisible();
	expect(document.querySelectorAll('figcaption')).toHaveLength(2);
	await expect.element(screen.getByRole('status')).toHaveAttribute('aria-live', 'polite');
	await expect.element(screen.getByRole('status')).toHaveTextContent('Slide 1 of 3');
	expectContract(root.element(), 'carousel', { ignore });
});

test('previous, next and the indicators select slides and report their source', async () => {
	const onchange = vi.fn();
	const screen = await render(CarouselTestHost, { loop: true, onchange });
	const value = screen.getByTestId('value');

	await expect.element(value).toHaveTextContent('harbor');
	await screen.getByRole('button', { name: 'Previous slide' }).click();
	await expect.element(value).toHaveTextContent('forest');
	expect(onchange).toHaveBeenLastCalledWith(
		expect.objectContaining({
			value: 'forest',
			previousValue: 'harbor',
			index: 2,
			source: 'previous',
			item: expect.objectContaining({ id: 'forest' }),
			previousItem: expect.objectContaining({ id: 'harbor' }),
			originalEvent: expect.any(Event)
		})
	);

	await screen.getByRole('button', { name: 'Next slide' }).click();
	await expect.element(value).toHaveTextContent('harbor');
	expect(onchange).toHaveBeenLastCalledWith(expect.objectContaining({ source: 'next', index: 0 }));

	await screen.getByRole('button', { name: 'Slide 2 of 3' }).click();
	await expect.element(value).toHaveTextContent('cliffs');
	expect(onchange).toHaveBeenLastCalledWith(
		expect.objectContaining({ source: 'indicator', previousValue: 'harbor' })
	);
	await expect
		.element(screen.getByRole('button', { name: 'Slide 2 of 3' }))
		.toHaveAttribute('aria-current', 'true');
	await expect.element(screen.getByRole('status')).toHaveTextContent('Slide 2 of 3');
	expect(onchange).toHaveBeenCalledTimes(3);
});

test('the buttons stop at the ends unless loop is set', async () => {
	const screen = await render(CarouselTestHost, { initialValue: 'harbor' });
	const previous = screen.getByRole('button', { name: 'Previous slide' });
	const next = screen.getByRole('button', { name: 'Next slide' });

	await expect.element(previous).toBeDisabled();
	await expect.element(next).toBeEnabled();
	await next.click();
	await next.click();
	await expect.element(screen.getByTestId('value')).toHaveTextContent('forest');
	await expect.element(next).toBeDisabled();
	await expect.element(previous).toBeEnabled();
});

test('loop keeps both buttons enabled', async () => {
	const screen = await render(CarouselTestHost, { loop: true });

	await expect.element(screen.getByRole('button', { name: 'Previous slide' })).toBeEnabled();
	await expect.element(screen.getByRole('button', { name: 'Next slide' })).toBeEnabled();
});

test('a bound value drives the selection without calling onchange', async () => {
	const onchange = vi.fn();
	const screen = await render(CarouselTestHost, { onchange });

	await screen.getByRole('button', { name: 'Select forest' }).click();
	await expect.element(screen.getByRole('region')).toHaveAttribute('data-selected-value', 'forest');
	await expect
		.element(screen.getByRole('group', { name: 'Slide 3 of 3' }))
		.toHaveAttribute('aria-current', 'true');
	expect(onchange).not.toHaveBeenCalled();
});

test('defaultValue sets the first selection and the first item is the fallback', async () => {
	const defaulted = await render(CarouselTestHost, { bound: false, initialValue: 'cliffs' });

	await expect
		.element(defaulted.getByRole('region'))
		.toHaveAttribute('data-selected-value', 'cliffs');
	await defaulted.unmount();

	const fallback = await render(CarouselTestHost);

	await expect.element(fallback.getByTestId('value')).toHaveTextContent('harbor');
});

test('moves the selection to the nearest item when the selected one is removed', async () => {
	const onchange = vi.fn();
	const screen = await render(CarouselTestHost, { onchange });

	await screen.getByRole('button', { name: 'Remove first' }).click();
	await expect.element(screen.getByTestId('value')).toHaveTextContent('cliffs');
	await expect
		.element(screen.getByRole('group', { name: 'Slide 1 of 2' }))
		.toHaveAttribute('aria-current', 'true');
	expect(onchange).toHaveBeenCalledTimes(1);
	expect(onchange).toHaveBeenLastCalledWith(
		expect.objectContaining({
			value: 'cliffs',
			previousValue: 'harbor',
			index: 0,
			source: 'items',
			item: expect.objectContaining({ id: 'cliffs' }),
			previousItem: expect.objectContaining({ id: 'harbor' })
		})
	);

	await screen.getByRole('button', { name: 'Select forest' }).click();
	await screen.getByRole('button', { name: 'Remove selected' }).click();
	await expect.element(screen.getByTestId('value')).toHaveTextContent('cliffs');
	expect(onchange).toHaveBeenLastCalledWith(
		expect.objectContaining({ value: 'cliffs', previousValue: 'forest', source: 'items' })
	);
});

test('the item snippet replaces the default slide and receives its state', async () => {
	const screen = await render(CarouselTestHost, { withItem: true });
	const custom = document.querySelector<HTMLElement>('[data-custom-item="cliffs"]')!;

	expect(document.querySelectorAll('img')).toHaveLength(0);
	expect(custom.dataset).toMatchObject({ index: '1', count: '3' });
	expect(custom.dataset.selected).toBeUndefined();
	expect(document.querySelector<HTMLElement>('[data-custom-item="harbor"]')!.dataset.selected).toBe(
		'true'
	);
	await expect.element(screen.getByRole('group', { name: 'Slide 2 of 3' })).toBeInTheDocument();
});

test('hides the buttons and indicators on request and when there is one slide', async () => {
	const { default: Carousel } = await import('./Carousel.svelte');
	const one = [{ id: 'a', src: 'data:,', alt: 'A' }];
	const screen = await render(Carousel, { items: one, 'aria-label': 'One' });

	expect(document.querySelector('[data-ui-carousel-next]')).toBeNull();
	expect(document.querySelector('[data-ui-carousel-indicators]')).toBeNull();
	await expect.element(screen.getByRole('status')).toHaveTextContent('Slide 1 of 1');
	await screen.unmount();

	const two = [...one, { id: 'b', src: 'data:,', alt: 'B' }];

	await render(Carousel, { items: two, 'aria-label': 'Two', controls: false, indicators: false });
	expect(document.querySelector('[data-ui-carousel-next]')).toBeNull();
	expect(document.querySelector('[data-ui-carousel-indicators]')).toBeNull();
});

test('labels replace the English strings', async () => {
	const { default: Carousel } = await import('./Carousel.svelte');
	const items = [
		{ id: 'a', src: 'data:,', alt: 'A' },
		{ id: 'b', src: 'data:,', alt: 'B' }
	];
	const screen = await render(Carousel, {
		items,
		'aria-labelledby': 'heading',
		labels: {
			next: 'Suivant',
			slide: (index, count) => `Image ${index + 1} sur ${count}`,
			status: (index) => `Image ${index + 1}`
		}
	});

	await expect.element(screen.getByRole('button', { name: 'Suivant' })).toBeVisible();
	await expect.element(screen.getByRole('button', { name: 'Previous slide' })).toBeVisible();
	await expect.element(screen.getByRole('group', { name: 'Image 2 sur 2' })).toBeInTheDocument();
	await expect.element(screen.getByRole('status')).toHaveTextContent('Image 1');
});

test('rejects invalid collection identities and an unknown value', async () => {
	const { default: Carousel } = await import('./Carousel.svelte');

	expect(() => validateCarouselItems([{ id: ' ', src: '/a.webp', alt: 'A' }])).toThrow(
		'Carousel item 0 needs a non-empty id.'
	);
	expect(() =>
		validateCarouselItems([
			{ id: 'same', src: '/a.webp', alt: 'A' },
			{ id: 'same', src: '/b.webp', alt: 'B' }
		])
	).toThrow('Carousel item id "same" is not unique.');
	await expect(
		render(Carousel, {
			items: [{ id: 'a', src: '/a.webp', alt: 'A' }],
			defaultValue: 'zzz',
			'aria-label': 'x'
		})
	).rejects.toThrow('Carousel value "zzz" names no item.');
});
