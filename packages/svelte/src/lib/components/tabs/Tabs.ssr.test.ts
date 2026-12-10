import { render } from 'svelte/server';
import { expect, test } from 'vitest';
import TabsSsrTestHost from './TabsSsrTestHost.svelte';

const { body } = render(TabsSsrTestHost);
/** The markup of the Tabs whose list is named `name`, up to the next Tabs. */
const section = (name: string) => {
	const start = body.indexOf(`aria-label="${name}"`);
	const end = body.indexOf('<div data-ui-tabs=', start);

	return body.slice(start, end < 0 ? undefined : end);
};

test('the server renders the selection from defaultValue, with only the active panel', () => {
	const html = section('Default');

	expect(html).toMatch(/id="[^"]*-tab-activity"[^>]*aria-selected="true"[^>]*tabindex="0"/);
	expect(html).toMatch(/id="[^"]*-tab-overview"[^>]*aria-selected="false"[^>]*tabindex="-1"/);
	expect(html).toContain('Activity default panel');
	expect(html).not.toContain('Overview default panel');
	expect(html).toMatch(/aria-hidden="true" hidden="" data-ui-tabs-indicator/);
});

test('the server renders a controlled value, hiding the other mounted panels', () => {
	const html = section('Controlled');

	expect(html).toMatch(/id="[^"]*-tab-overview"[^>]*aria-selected="true"/);
	expect(html).toMatch(/role="tabpanel"[^>]*id="[^"]*-panel-overview"[^>]*tabindex="0"(?! hidden)/);
	expect(html).toMatch(/role="tabpanel"[^>]*id="[^"]*-panel-activity"[^>]*hidden=""/);
});

test('the server replaces a bound id that names a disabled item', () => {
	const html = section('Fallback');

	expect(html).toMatch(/id="[^"]*-tab-overview"[^>]*aria-selected="true"/);
	expect(html).toContain('Overview fallback panel');
	expect(html).not.toContain('Activity fallback panel');
	expect(html).not.toContain('Disabled fallback panel');
});
