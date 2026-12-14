import { describe, expect, test } from 'vitest';
import schema from '../../../../../contract/component.schema.json';
import {
	contracts,
	expectContract,
	type ComponentContract,
	type ContractOptions
} from './contract.js';

const fixtures: Record<string, ComponentContract> = {
	button: {
		component: 'Button',
		root: 'data-ui-button',
		parts: { label: 'data-ui-button-label' },
		state: {
			'data-variant': ['primary', 'ghost'],
			'data-loading': 'boolean',
			'data-for': 'string'
		}
	},
	spinner: {
		component: 'Spinner',
		root: 'data-ui-spinner',
		parts: {},
		state: { 'data-size': ['sm', 'md'] }
	},
	floating: {
		component: 'Floating',
		root: 'data-ui-floating',
		parts: { layer: 'data-ui-floating-layer' },
		state: { 'data-kind': ['menu'], 'data-size': ['lg'] }
	}
};

function markup(html: string): Element {
	const host = document.createElement('div');
	host.innerHTML = html;

	return host.firstElementChild!;
}

function check(html: string, name = 'button', ignore?: string[], options: ContractOptions = {}) {
	return () => expectContract(markup(html), name, { contracts: fixtures, ignore, ...options });
}

describe('expectContract', () => {
	test('passes markup that uses only listed parts and state values', () => {
		expect(
			check(`
				<button data-ui-button data-variant="ghost" data-loading data-for="any text">
					<span data-ui-button-label data-loading="true">Save</span>
				</button>
			`)
		).not.toThrow();
	});

	test('fails on a data-ui attribute that is not the root or a part', () => {
		expect(check('<button data-ui-button><span data-ui-button-icon></span></button>')).toThrow(
			'data-ui-button-icon on <span> is not a Button part'
		);
	});

	test('fails on a state attribute the contract does not list', () => {
		expect(check('<button data-ui-button data-tone="danger"></button>')).toThrow(
			'data-tone on <button> is not a Button state'
		);
	});

	test('fails on a value outside the enum', () => {
		expect(check('<button data-ui-button data-variant="danger"></button>')).toThrow(
			'data-variant="danger" is not one of "primary", "ghost"'
		);
	});

	test('fails on a boolean state written as a value', () => {
		expect(check('<button data-ui-button data-loading="false"></button>')).toThrow(
			'data-loading="false" is a boolean state'
		);
	});

	test('fails when the element is not the component root', () => {
		expect(check('<span data-ui-button-label></span>')).toThrow(
			'<span> is not a Button root: no data-ui-button'
		);
	});

	test('checks a nested component against its own contract', () => {
		expect(
			check('<button data-ui-button><span data-ui-spinner data-size="sm"></span></button>')
		).not.toThrow();
		expect(
			check('<button data-ui-button><span data-ui-spinner data-variant="ghost"></span></button>')
		).toThrow('data-variant on <span> is not a Spinner state');
	});

	test('skips ignored attributes and leaves ARIA and native attributes alone', () => {
		expect(
			check(
				'<button data-ui-button data-testid="save" aria-busy="true" class="x" id="save"></button>',
				'button',
				['data-testid']
			)
		).not.toThrow();
	});

	test('lists every problem at once', () => {
		expect(check('<button data-ui-button data-tone="a" data-variant="b"></button>')).toThrow(
			/data-tone[\s\S]*data-variant/
		);
	});

	test('rejects an unknown contract name', () => {
		expect(check('<button data-ui-button></button>', 'missing')).toThrow(
			'No contract named "missing"'
		);
	});

	test('checks an element as a part instead of the root', () => {
		const layer = '<div data-ui-floating-layer data-kind="menu"></div>';

		expect(check(layer, 'floating', undefined, { part: 'layer' })).not.toThrow();
		expect(check(layer, 'floating')).toThrow('<div> is not a Floating root: no data-ui-floating');
		expect(check('<div></div>', 'floating', undefined, { part: 'layer' })).toThrow(
			'<div> is not a Floating layer part: no data-ui-floating-layer'
		);
		expect(check(layer, 'floating', undefined, { part: 'missing' })).toThrow(
			'No part named "missing" in the Floating contract'
		);
	});

	test('accepts the parts and states of contracts given with', () => {
		const mixed = `
			<button data-ui-button data-variant="ghost">
				<span data-ui-floating-layer data-kind="menu" data-ui-button-label></span>
			</button>
		`;

		expect(check(mixed)).toThrow('data-ui-floating-layer on <span> is not a Button part');
		expect(check(mixed, 'button', undefined, { with: ['floating'] })).not.toThrow();
		expect(
			check('<button data-ui-button data-kind="tooltip"></button>', 'button', undefined, {
				with: ['floating']
			})
		).toThrow('data-kind="tooltip" is not one of "menu"');
		// A state both contracts declare takes either's values.
		expect(
			check('<span data-ui-spinner data-size="lg"></span>', 'spinner', undefined, {
				with: ['floating']
			})
		).not.toThrow();
	});

	test('keeps a with contract out of nested components', () => {
		expect(
			check(
				'<button data-ui-button><span data-ui-spinner data-size="lg"></span></button>',
				'button',
				undefined,
				{
					with: ['floating']
				}
			)
		).toThrow('data-size="lg" is not one of "sm", "md"');
	});
});

const kebab = (name: string) => name.replace(/[A-Z]/g, (c, i) => (i ? '-' : '') + c.toLowerCase());

describe('contract/components', () => {
	test('is loaded', () => {
		expect(Object.keys(contracts)).toContain('separator');
	});

	test.each(Object.entries(contracts))('%s follows the naming rules', (file, contract) => {
		expect(kebab(contract.component)).toBe(file);
		expect(contract.root).toBe(`data-ui-${file}`);

		// A part is named after its own root, or is a core attachment hook another contract declares too.
		const shared = Object.values(contracts)
			.filter((other) => other !== contract)
			.flatMap((other) => Object.values(other.parts));

		for (const [part, attribute] of Object.entries(contract.parts)) {
			const own = `${contract.root}-${kebab(part)}`;

			expect(attribute === own || shared.includes(attribute), `${part}: ${attribute}`).toBe(true);
		}
		for (const [attribute, values] of Object.entries(contract.state)) {
			expect(attribute).toMatch(/^data-(?!ui-)[a-z][a-z0-9-]*$/);
			expect(
				values === 'boolean' || values === 'string' || (Array.isArray(values) && values.length > 0)
			).toBe(true);
		}
	});
});

describe('contract names', () => {
	const partName = new RegExp(schema.properties.parts.propertyNames.pattern);
	const partAttribute = new RegExp(schema.properties.parts.additionalProperties.pattern);
	const stateName = new RegExp(schema.properties.state.propertyNames.pattern);

	test.each(Object.entries(contracts))('%s matches the schema patterns', (file, contract) => {
		const broken = [
			...Object.keys(contract.parts)
				.filter((name) => !partName.test(name))
				.map((name) => `part name "${name}"`),
			...Object.values(contract.parts)
				.filter((attribute) => !partAttribute.test(attribute))
				.map((attribute) => `part attribute "${attribute}"`),
			...Object.keys(contract.state)
				.filter((name) => !stateName.test(name))
				.map((name) => `state name "${name}"`)
		];

		expect(broken, `${file}.json`).toEqual([]);
	});
});
