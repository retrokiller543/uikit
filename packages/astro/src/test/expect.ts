import { expect } from 'vitest';
import type { ContainerRenderOptions } from 'astro/container';
import { renderRoot, type Component } from './render.js';

/**
 * Renders a component with an id, a class, a data attribute and `slot` next to the given `options`,
 * and checks that the root takes all of them but `slot`. Returns the root, for further checks.
 */
export async function expectForwarded(
	component: Component,
	options: ContainerRenderOptions = {}
): Promise<Element> {
	const shared = { id: 'forwarded', class: 'custom', 'data-row': '1', slot: 'aside' };
	const root = await renderRoot(component, {
		...options,
		props: { ...shared, ...options.props }
	});

	expect(root.id).toBe(shared.id);
	expect(root.className).toBe(shared.class);
	expect(root.getAttribute('data-row')).toBe(shared['data-row']);
	expect(root.hasAttribute('slot')).toBe(false);

	return root;
}

/**
 * Like {@link expectForwarded}, for a component with a native gauge: a foreign role, `aria-hidden`
 * and the ARIA value attributes are dropped, and the name the consumer gave stays.
 */
export async function expectNativeValueSemantics(
	component: Component,
	props: Record<string, unknown> = {}
): Promise<Element> {
	const dropped = {
		role: 'presentation',
		'aria-hidden': 'true',
		'aria-valuemin': 1,
		'aria-valuemax': 2,
		'aria-valuenow': 1
	};
	const root = await expectForwarded(component, {
		props: { 'aria-labelledby': 'name', ...dropped, ...props }
	});

	expect(root.getAttribute('aria-labelledby')).toBe('name');
	expect(root.getAttributeNames().filter((name) => name in dropped)).toEqual([]);

	return root;
}
