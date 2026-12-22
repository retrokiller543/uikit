import type { AstroGlobal } from 'astro';

/** The part of `Astro.slots` the content checks need. */
type Slots = Pick<AstroGlobal['slots'], 'has'>;

/**
 * Whether optional content was given, as the slot `name` or as the prop of the same name whose
 * value is `prop`. An empty string counts as not given. Throws when both are given.
 *
 * Render the content as a slot whose fallback is the prop, so Astro escapes the prop.
 *
 * @example
 * const hasTitle = hasContent('Banner', Astro.slots, 'title', title);
 *
 * {hasTitle && <strong><slot name="title">{title}</slot></strong>}
 */
export function hasContent(component: string, slots: Slots, name: string, prop?: string): boolean {
	const fromSlot = slots.has(name);
	const fromProp = prop !== undefined && prop !== '';

	if (fromSlot && fromProp) {
		throw new Error(`${component}: pass "${name}" as a prop or as a slot, not both.`);
	}

	return fromSlot || fromProp;
}

/**
 * Throws unless required content was given; see {@link hasContent}. Leave `prop` out for content
 * that is only a slot. TypeScript cannot check slots, so this is what reports a missing one.
 *
 * @example
 * requireContent('Badge', Astro.slots, 'default');
 */
export function requireContent(component: string, slots: Slots, name: string, prop?: string): void {
	if (hasContent(component, slots, name, prop)) return;

	throw new Error(
		name === 'default'
			? `${component}: content is required between its tags.`
			: `${component}: "${name}" is required.`
	);
}
