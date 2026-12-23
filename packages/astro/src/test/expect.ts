import { expectContract } from '@tosic/uikit-contract/testing';
import { expect } from 'vitest';
import type { ContainerRenderOptions } from 'astro/container';
import { render, renderRoot, type Component } from './render.js';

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

/**
 * Checks that a component with an `announcement` prop may have blank content only when it is
 * `polite`: it then renders the `status` role with an empty `part`, keeping to its contract, and
 * otherwise throws, naming itself as `name`. The contract and `part` are `name` in lower case.
 */
export async function expectPoliteMayBeEmpty(
	component: Component,
	{ name, part, props = {} }: { name: string; part: string; props?: Record<string, unknown> }
): Promise<void> {
	const contract = name.toLowerCase();

	for (const slots of [{}, { default: '  ' }]) {
		const root = await renderRoot(component, {
			slots,
			props: { ...props, announcement: 'polite' }
		});

		expect(root.getAttribute('role')).toBe('status');
		expect(root.querySelector(`[data-ui-${contract}-${part}]`)?.innerHTML).toBe('');
		expectContract(root, contract);

		for (const announcement of ['none', 'assertive']) {
			await expect(render(component, { slots, props: { ...props, announcement } })).rejects.toThrow(
				`${name}: content is required between its tags.`
			);
		}
	}
}
