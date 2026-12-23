import type { AstroGlobal } from 'astro';
import type { FeedbackAnnouncement } from '@tosic/uikit-core/markup';

/** The part of `Astro.slots` that reading content needs. */
type Slots = Pick<AstroGlobal['slots'], 'has' | 'render'>;

/** Content of a component: HTML a slot rendered, or text from a prop. Show it with `Content.astro`. */
export type Content = { html: string } | { text: string };

/** Options of {@link findContent} and {@link requireContent}. */
export type ContentOptions = {
	/** Value of the prop that gives the same content as text. */
	prop?: string;
	/**
	 * Arguments for a slot whose content is a function, as in `{(control) => <input {...control} />}`.
	 * Always give them for such a slot: without them Astro calls the function with none.
	 *
	 * Such a slot may hold only the function. With another expression beside it, Astro ignores the
	 * arguments, and markup or text beside it is dropped. Neither is reported, so a component that
	 * needs the function called has to check that it was.
	 */
	args?: unknown[];
};

/**
 * Optional content, given as the slot `name` or as a prop; `undefined` when it was not given.
 * Throws when both give it.
 *
 * What the slot renders decides, because `Astro.slots.has` is also true for a slot that is written
 * but empty, such as one a wrapper forwards. Only whitespace and HTML comments count as not given,
 * in a slot and in a prop.
 *
 * This renders the slot, so call it once per slot and show the result with `Content.astro`, never
 * with `<slot />` as well: a second rendering would repeat the work and take new ids.
 *
 * Scripts and styles of components in the slot are kept. One limit comes from Astro: when the first
 * use of a component with a script is in such a slot inside a `<template>`, Astro can leave the
 * script out of the rest of the page.
 *
 * @example
 * const heading = await findContent('Banner', Astro.slots, 'title', { prop: title });
 *
 * {heading && <strong><Content of={heading} /></strong>}
 */
export async function findContent(
	component: string,
	slots: Slots,
	name: string,
	{ prop = '', args = [] }: ContentOptions = {}
): Promise<Content | undefined> {
	const html = slots.has(name) ? await slots.render(name, args) : '';
	const fromSlot = !isBlank(html);
	const fromProp = !isBlank(prop);

	if (fromSlot && fromProp) {
		throw new Error(`${component}: pass "${name}" as a prop or as a slot, not both.`);
	}

	if (fromSlot) return { html };

	return fromProp ? { text: prop } : undefined;
}

/**
 * Required content: like {@link findContent}, but throws when it was not given. TypeScript cannot
 * check slots, so this is what reports a missing one.
 *
 * @example
 * const content = await requireContent('Badge', Astro.slots, 'default');
 *
 * <span><Content of={content} /></span>
 */
export async function requireContent(
	component: string,
	slots: Slots,
	name: string,
	options?: ContentOptions
): Promise<Content> {
	const content = await findContent(component, slots, name, options);

	if (content) return content;

	throw new Error(
		name === 'default'
			? `${component}: content is required between its tags.`
			: `${component}: "${name}" is required.`
	);
}

/**
 * The default slot of a component that can be announced. A `polite` region may be left empty for a
 * script to fill, so only then can it be `undefined`; otherwise it is required, as by
 * {@link requireContent}.
 *
 * @example
 * const content = await announcedContent('Callout', Astro.slots, announcement);
 *
 * <span>{content && <Content of={content} />}</span>
 */
export async function announcedContent(
	component: string,
	slots: Slots,
	announcement: FeedbackAnnouncement
): Promise<Content | undefined> {
	const read = announcement === 'polite' ? findContent : requireContent;

	return read(component, slots, 'default');
}

/**
 * For a component that takes no content between its tags: throws when the default slot renders any,
 * which would otherwise be dropped. `hint` says what to pass instead; leave it out for a component
 * that has nothing to pass.
 *
 * @example
 * await rejectContent('Select', Astro.slots, 'the choices as "options"');
 */
export async function rejectContent(component: string, slots: Slots, hint?: string): Promise<void> {
	if (await findContent(component, slots, 'default')) {
		throw new Error(
			hint
				? `${component}: pass ${hint}, not between its tags.`
				: `${component}: takes no content between its tags.`
		);
	}
}

/** Whether only whitespace and closed HTML comments are in `content`. Reads it once, front to back. */
function isBlank(content: string): boolean {
	let rest = content.trimStart();

	while (rest.startsWith('<!--')) {
		const end = rest.indexOf('-->', 4);

		if (end === -1) return false;

		rest = rest.slice(end + 3).trimStart();
	}

	return rest === '';
}
