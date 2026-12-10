import { expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import CarouselTestHost from './CarouselTestHost.svelte';

const viewport = () => document.querySelector<HTMLElement>('[data-ui-carousel-viewport]')!;
const slideWidth = () => viewport().clientWidth;

test('selection follows a user scroll once it comes to rest, as source scroll', async () => {
	const onchange = vi.fn();
	const screen = await render(CarouselTestHost, { onchange });

	await expect.element(screen.getByTestId('value')).toHaveTextContent('harbor');
	viewport().scrollTo({ left: slideWidth() * 2, behavior: 'instant' });
	await expect.element(screen.getByTestId('value')).toHaveTextContent('forest');
	expect(onchange).toHaveBeenCalledTimes(1);
	expect(onchange).toHaveBeenLastCalledWith(
		expect.objectContaining({
			source: 'scroll',
			value: 'forest',
			previousValue: 'harbor',
			index: 2
		})
	);
	await expect
		.element(screen.getByRole('group', { name: 'Slide 3 of 3' }))
		.toHaveAttribute('aria-current', 'true');
});

test('a scroll stopping nearer another slide selects the one nearest the centre', async () => {
	const screen = await render(CarouselTestHost);

	viewport().style.scrollSnapType = 'none';
	viewport().scrollTo({ left: slideWidth() * 1.4, behavior: 'instant' });
	await expect.element(screen.getByTestId('value')).toHaveTextContent('cliffs');
});

test('a selection change scrolls its slide into view without selecting the slides it passes', async () => {
	const onchange = vi.fn();
	const screen = await render(CarouselTestHost, { onchange });

	await screen.getByRole('button', { name: 'Slide 3 of 3' }).click();
	await expect.poll(() => viewport().scrollLeft).toBeCloseTo(slideWidth() * 2, 0);
	await expect.element(screen.getByTestId('value')).toHaveTextContent('forest');
	await new Promise((resolve) => setTimeout(resolve, 300));
	expect(onchange).toHaveBeenCalledTimes(1);
	expect(onchange).toHaveBeenLastCalledWith(expect.objectContaining({ source: 'indicator' }));
});

test('a programmatic scroll does not swallow the next user scroll', async () => {
	const onchange = vi.fn();
	const screen = await render(CarouselTestHost, { onchange });

	await screen.getByRole('button', { name: 'Next slide' }).click();
	await expect.poll(() => viewport().scrollLeft).toBeCloseTo(slideWidth(), 0);
	await new Promise((resolve) => setTimeout(resolve, 200));
	viewport().scrollTo({ left: 0, behavior: 'instant' });
	await expect.element(screen.getByTestId('value')).toHaveTextContent('harbor');
	expect(onchange).toHaveBeenLastCalledWith(expect.objectContaining({ source: 'scroll' }));
});

test('a selection set from outside scrolls the viewport to the slide', async () => {
	const screen = await render(CarouselTestHost, { initialValue: 'cliffs' });

	await expect.poll(() => viewport().scrollLeft).toBeCloseTo(slideWidth(), 0);
	await screen.getByRole('button', { name: 'Select forest' }).click();
	await expect.poll(() => viewport().scrollLeft).toBeCloseTo(slideWidth() * 2, 0);
});

test('where scrollend is missing, a pause in scroll events stands in for it', async () => {
	const proto = HTMLElement.prototype;
	const descriptor = Object.getOwnPropertyDescriptor(proto, 'onscrollend');

	expect(descriptor).toBeDefined();
	delete (proto as { onscrollend?: unknown }).onscrollend;
	expect('onscrollend' in document.body).toBe(false);

	try {
		const onchange = vi.fn();
		const screen = await render(CarouselTestHost, { onchange });

		viewport().scrollTo({ left: slideWidth(), behavior: 'instant' });
		await expect.element(screen.getByTestId('value')).toHaveTextContent('cliffs');
		expect(onchange).toHaveBeenCalledTimes(1);
		expect(onchange).toHaveBeenLastCalledWith(expect.objectContaining({ source: 'scroll' }));
	} finally {
		Object.defineProperty(proto, 'onscrollend', descriptor!);
	}
});
