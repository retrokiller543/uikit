import type { HTMLAttributes } from 'astro/types';

/** The `style` attribute as Astro takes it: CSS text, or an object of declarations. */
type Style = HTMLAttributes<'span'>['style'];

/**
 * The consumer's `style` with the declarations a component sets itself, which win. A declaration
 * without a value is left out, so the consumer's stays. Astro writes a `style` object itself, so
 * one stays an object.
 *
 * A component's own value that contains `;`, `{` or `}` throws, in both forms, because it would add
 * declarations of its own. The consumer's `style` is not checked.
 *
 * @example
 * <span {...attributes(rest, { style: styles(style, { '--ui-skeleton-width': '4rem' }) })} />
 */
export function styles(style: Style, own: Record<string, string | undefined>): Style {
	const set = Object.entries(own).filter(([, value]) => value?.trim());
	const unsafe = set.find(([, value]) => /[;{}]/.test(value!));

	if (unsafe) {
		throw new Error(`styles: "${unsafe[0]}" cannot contain ";", "{" or "}": ${unsafe[1]}`);
	}

	if (typeof style === 'object' && style !== null) {
		return { ...style, ...Object.fromEntries(set) };
	}

	const declarations = [style, ...set.map(([name, value]) => `${name}:${value}`)];

	return declarations.filter(Boolean).join(';') || undefined;
}
