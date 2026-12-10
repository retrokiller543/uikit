/** The ids a disclosure's trigger and content name each other by. */
export type DisclosureIds = { trigger: string; content: string };

/** The attributes of a disclosure trigger button: identity, state and the link to its content. */
export type DisclosureTriggerProps = {
	/** Hydration-stable id, which the content region names itself by. */
	id: string;
	/** Always `'button'`, so the trigger never submits a form. */
	type: 'button';
	/** Whether the disclosure is disabled. */
	disabled: boolean;
	/** Whether the content is shown. */
	'aria-expanded': boolean;
	/** The id of the content region; absent while that region is not rendered. */
	'aria-controls'?: string;
};

/** The attributes of a disclosure content region: identity, visibility and the link to its trigger. */
export type DisclosureContentProps = {
	id: string;
	role: 'group' | 'region';
	hidden: boolean;
	'aria-labelledby': string;
};

/** Hydration-stable ids for the disclosure with this base. */
export function disclosureIds(base: string): DisclosureIds {
	return { trigger: `${base}-trigger`, content: `${base}-content` };
}

/** Writes the trigger's ARIA from the open state; `rendered` is whether the content is in the DOM. Shared by Disclosure and Accordion. */
export function triggerProps(
	ids: DisclosureIds,
	open: boolean,
	disabled: boolean,
	rendered = true
) {
	return {
		id: ids.trigger,
		type: 'button',
		disabled,
		'aria-expanded': open,
		'aria-controls': rendered ? ids.content : undefined
	} satisfies DisclosureTriggerProps;
}

/** Writes the content region's ARIA from the open state. Shared by Disclosure and Accordion. */
export function contentProps(ids: DisclosureIds, open: boolean, role: 'group' | 'region') {
	return {
		id: ids.content,
		role,
		hidden: !open,
		'aria-labelledby': ids.trigger
	} satisfies DisclosureContentProps;
}
