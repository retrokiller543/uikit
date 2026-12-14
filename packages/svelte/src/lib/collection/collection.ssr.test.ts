import { render } from 'svelte/server';
import { expect, test } from 'vitest';
import CollectionSsrHost from './CollectionSsrHost.svelte';

const { body } = render(CollectionSsrHost);
/** The markup of the list named `name`. */
const list = (name: string) => body.slice(body.indexOf(`aria-label="${name}"`)).split('</ul>')[0];

test('the server renders the first page of a local source', () => {
	expect(list('local')).toContain('data-status="ready"');
	expect(list('local')).toContain('<li>Household</li>');
	expect(list('local')).toContain('<li>Travel</li>');
	expect(list('local')).not.toContain('Savings');
});

test('the server leaves a loader idle with nothing shown', () => {
	expect(list('client')).toContain('data-status="idle"');
	expect(list('client')).not.toContain('<li>');
});

test('the server renders an external source from its initial page', () => {
	expect(list('external')).toMatch(/data-status="ready" data-page="2"/);
	expect(list('external')).toContain('<li>Savings</li>');
});

test('the server leaves an external page past the end loading, with the last page as the page', () => {
	expect(list('pastEnd')).toMatch(/data-status="loading" data-page="2"/);
	expect(list('pastEnd')).not.toContain('<li>');
});
