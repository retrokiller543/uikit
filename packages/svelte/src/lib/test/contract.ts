/// <reference types="vite/client" />
// Test-only: checks rendered markup against contract/components/*.json. Excluded from the
// published files in package.json.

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
	/** Contracts to check against instead of contract/components; for this helper's own tests. */
	contracts?: Record<string, ComponentContract>;
};

const files = import.meta.glob<ComponentContract>('../../../../../contract/components/*.json', {
	eager: true,
	import: 'default'
});

/** Every contract, keyed by file name without `.json` (the component name in kebab-case). */
export const contracts: Record<string, ComponentContract> = Object.fromEntries(
	Object.entries(files).map(([path, contract]) => [path.replace(/^.*\/|\.json$/g, ''), contract])
);

const PART = /^data-ui-/;
const STATE = /^data-/;

/** The contract, other than `except`, whose root attribute `element` carries. */
function nestedContract(
	element: Element,
	except: string,
	registry: Record<string, ComponentContract>
): string | undefined {
	return Object.keys(registry).find(
		(name) => name !== except && element.hasAttribute(registry[name].root)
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

function collect(root: Element, name: string, options: ContractOptions, problems: string[]) {
	const registry = options.contracts ?? contracts;
	const contract = registry[name];
	if (!contract) throw new Error(`No contract named "${name}" in contract/components`);

	const parts = new Set([contract.root, ...Object.values(contract.parts)]);
	const ignored = new Set(options.ignore);

	if (!root.hasAttribute(contract.root)) {
		problems.push(`<${root.localName}> is not a ${contract.component} root: no ${contract.root}`);
	}

	const visit = (element: Element) => {
		const nested = element === root ? undefined : nestedContract(element, name, registry);
		// Another component rendered inside this one answers to its own contract.
		if (nested) return collect(element, nested, options, problems);

		for (const { name: attribute, value } of element.attributes) {
			if (ignored.has(attribute)) continue;
			if (PART.test(attribute)) {
				if (!parts.has(attribute)) {
					problems.push(
						`${attribute} on <${element.localName}> is not a ${contract.component} part`
					);
				}
			} else if (STATE.test(attribute)) {
				const allowed = contract.state[attribute];
				const problem =
					allowed === undefined
						? `${attribute} on <${element.localName}> is not a ${contract.component} state`
						: checkValue(attribute, value, allowed);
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
 * checked.
 *
 * @example
 * ```ts
 * expectContract(screen.getByRole('separator').element(), 'separator');
 * ```
 */
export function expectContract(root: Element, name: string, options: ContractOptions = {}): void {
	const problems: string[] = [];

	collect(root, name, options, problems);
	if (problems.length > 0) {
		throw new Error(`Markup breaks the ${name} contract:\n- ${problems.join('\n- ')}`);
	}
}
