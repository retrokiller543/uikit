import { describe, expect, test } from 'vitest';
import { contracts, expectContract, type ComponentContract } from './contract.js';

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
	}
};

function markup(html: string): Element {
	const host = document.createElement('div');
	host.innerHTML = html;

	return host.firstElementChild!;
}

function check(html: string, name = 'button', ignore?: string[]) {
	return () => expectContract(markup(html), name, { contracts: fixtures, ignore });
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
