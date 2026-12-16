import type { RenderResult } from 'vitest-browser-svelte';

/** The JSON a test host writes in the element with this test id, parsed. */
export function readJson(screen: Pick<RenderResult<any>, 'getByTestId'>, testId: string) {
	return JSON.parse(screen.getByTestId(testId).element().textContent ?? '{}');
}
