/// <reference types="vite/client" />
// Test-only: checks rendered markup against contract/components/*.json. It reads them from the
// repository through Vite's `import.meta.glob`, so it works only inside this workspace.

/** Allowed values of a state attribute: an enum, presence only, or free text. */
export type StateValues = string[] | 'boolean' | 'string';

/** One `contract/components/<name>.json` file. */
export type ComponentContract = {
	component: string;
	root: string;
	parts: Record<string, string>;
	state: Record<string, StateValues>;
};

/** Options for {@link expectContract}. */
export type ContractOptions = {
	/** Attributes the test itself put on the markup, such as `data-testid`. */
	ignore?: string[];
	/**
	 * The part of the contract `root` is, when it is not the contract's root: a part rendered apart
	 * from the root, or a part of a contract whose root no element carries, such as `floating`'s
	 * `layer`.
	 */
	part?: string;
	/**
	 * Other contracts whose parts and states the markup may carry too, such as `floating` for a
	 * component whose own element is the floating layer. A state both declare may hold either's values.
	 */
	with?: string[];
	/** Contracts to check against instead of contract/components; for this helper's own tests. */
	contracts?: Record<string, ComponentContract>;
};

const files = import.meta.glob<ComponentContract>('../../../contract/components/*.json', {
	eager: true,
	import: 'default'
});

/** Every contract, keyed by file name without `.json` (the component name in kebab-case). */
export const contracts: Record<string, ComponentContract> = Object.fromEntries(
	Object.entries(files).map(([path, contract]) => [path.replace(/^.*\/|\.json$/g, ''), contract])
);

const PART = /^data-ui-/;
const STATE = /^data-/;

/** The contract, other than those in `except`, whose root attribute `element` carries. */
function nestedContract(
	element: Element,
	except: string[],
	registry: Record<string, ComponentContract>
): string | undefined {
	return Object.keys(registry).find(
		(name) => !except.includes(name) && element.hasAttribute(registry[name].root)
	);
}

function checkValue(attribute: string, value: string, allowed: StateValues): string | undefined {
	if (allowed === 'string') return undefined;
	if (allowed === 'boolean') {
		return value === '' || value === 'true'
			? undefined
			: `${attribute}="${value}" is a boolean state: present (empty or "true") or absent`;
	}

	return allowed.includes(value)
		? undefined
		: `${attribute}="${value}" is not one of ${allowed.map((v) => `"${v}"`).join(', ')}`;
}

function find(registry: Record<string, ComponentContract>, name: string): ComponentContract {
	const contract = registry[name];
	if (!contract) throw new Error(`No contract named "${name}" in contract/components`);

	return contract;
}

function collect(
	root: Element,
	name: string,
	options: ContractOptions,
	problems: string[],
	part?: string
) {
	const registry = options.contracts ?? contracts;
	const contract = find(registry, name);
	const others = options.with ?? [];
	const all = [contract, ...others.map((other) => find(registry, other))];
	const parts = new Set(all.flatMap((each) => [each.root, ...Object.values(each.parts)]));
	const ignored = new Set(options.ignore);
	const rootAttribute = part === undefined ? contract.root : contract.parts[part];

	if (rootAttribute === undefined) {
		throw new Error(`No part named "${part}" in the ${contract.component} contract`);
	}
	if (!root.hasAttribute(rootAttribute)) {
		const what = part === undefined ? 'root' : `${part} part`;

		problems.push(
			`<${root.localName}> is not a ${contract.component} ${what}: no ${rootAttribute}`
		);
	}

	const visit = (element: Element) => {
		const nested =
			element === root ? undefined : nestedContract(element, [name, ...others], registry);
		// Another component rendered inside this one answers to its own contract alone.
		if (nested) return collect(element, nested, { ...options, with: undefined }, problems);

		for (const { name: attribute, value } of element.attributes) {
			if (ignored.has(attribute)) continue;
			if (PART.test(attribute)) {
				if (!parts.has(attribute)) {
					problems.push(
						`${attribute} on <${element.localName}> is not a ${contract.component} part`
					);
				}
			} else if (STATE.test(attribute)) {
				const checks = all
					.filter((each) => each.state[attribute] !== undefined)
					.map((each) => checkValue(attribute, value, each.state[attribute]));
				const problem =
					checks.length === 0
						? `${attribute} on <${element.localName}> is not a ${contract.component} state`
						: checks.every(Boolean) && checks[0];
				if (problem) problems.push(problem);
			}
		}
		for (const child of element.children) visit(child);
	};

	visit(root);
}

/**
 * Fails unless the markup under `root` (inclusive) keeps to the named contract: every `data-ui-*`
 * attribute is the contract's root or one of its parts, every other `data-*` attribute is a listed
 * state, and enum and boolean states hold an allowed value. An element carrying another
 * contract's root is checked against that contract instead. ARIA and native attributes are not
 * checked. `part` and `with` cover a part checked on its own and markup that mixes in another
 * contract, such as the floating layer's.
 *
 * @example
 * ```ts
 * expectContract(screen.getByRole('separator').element(), 'separator');
 * expectContract(tooltip, 'floating', { part: 'layer' });
 * expectContract(listbox, 'combobox', { part: 'listbox', with: ['floating'] });
 * ```
 */
export function expectContract(root: Element, name: string, options: ContractOptions = {}): void {
	const problems: string[] = [];

	collect(root, name, options, problems, options.part);
	if (problems.length > 0) {
		throw new Error(`Markup breaks the ${name} contract:\n- ${problems.join('\n- ')}`);
	}
}
