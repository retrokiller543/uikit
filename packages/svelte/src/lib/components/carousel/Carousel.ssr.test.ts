import { render } from 'svelte/server';
import { expect, test } from 'vitest';
import CarouselTestHost from './CarouselTestHost.svelte';

test('the server renders the selected slide, its indicator and the status', () => {
	const { body } = render(CarouselTestHost, { props: { bound: false, initialValue: 'cliffs' } });

	expect(body).toContain('data-selected-value="cliffs"');
	expect(body).toMatch(/aria-label="Slide 2 of 3" aria-current="true"/);
	expect(body).toMatch(/role="status"[^>]*>\s*Slide 2 of 3/);
	expect(body).toContain('loading="eager"');
});
