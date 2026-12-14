import type { Point } from '@tosic/uikit-core/attachments';

export type ActivationStyle = 'item' | 'handle';

/** An inline style value and its `important` priority, saved so it can be put back after a drag. */
export type InlineProperty = {
	/** The inline value, empty when the property was not set. */
	value: string;
	/** `'important'` or an empty string. */
	priority: string;
};

const OFFSET_PROPERTIES = ['--ui-sortable-x', '--ui-sortable-y'];

/**
 * Gives a drag source the grab cursor and, when `touch` can start its drag, turns off touch
 * panning, through variables a theme can override. The cleanup puts back the element's own inline
 * values.
 */
export function applyActivationStyle(
	element: HTMLElement,
	type: ActivationStyle,
	touch: boolean
): () => void {
	const cursor = element.style.getPropertyValue('cursor');
	const cursorPriority = element.style.getPropertyPriority('cursor');
	const touchAction = element.style.getPropertyValue('touch-action');
	const touchActionPriority = element.style.getPropertyPriority('touch-action');
	const cursorVariable =
		type === 'handle' ? '--ui-sortable-handle-cursor' : '--ui-sortable-item-cursor';

	element.style.setProperty(
		'cursor',
		`var(--ui-sortable-active-source-cursor, var(${cursorVariable}, grab))`
	);

	if (touch) element.style.setProperty('touch-action', 'var(--ui-sortable-touch-action, none)');

	return () => {
		element.style.setProperty('cursor', cursor, cursorPriority);

		if (touch) element.style.setProperty('touch-action', touchAction, touchActionPriority);
	};
}

/** Adds a visually hidden, polite live region right after the zone, for move announcements. */
export function createLiveRegion(zone: HTMLElement): HTMLElement {
	const region = zone.ownerDocument.createElement('span');

	region.setAttribute('aria-live', 'polite');
	region.setAttribute('aria-atomic', 'true');
	region.setAttribute('data-ui-sortable-live', '');
	Object.assign(region.style, {
		position: 'absolute',
		width: '1px',
		height: '1px',
		padding: '0',
		margin: '-1px',
		overflow: 'hidden',
		clip: 'rect(0, 0, 0, 0)',
		whiteSpace: 'nowrap',
		border: '0'
	});
	zone.parentElement?.insertBefore(region, zone.nextSibling);

	return region;
}

/** Records an item's own inline offset variables, to put back once the drag ends. */
export function snapshotOffset(node: HTMLElement): ReadonlyMap<string, InlineProperty> {
	return new Map(
		OFFSET_PROPERTIES.map((property) => [
			property,
			{
				value: node.style.getPropertyValue(property),
				priority: node.style.getPropertyPriority(property)
			}
		])
	);
}

/**
 * Measures an item where it comes to rest: a theme may still be animating it back from the drag
 * before, so its running transitions jump to their end first.
 */
export function restingRect(node: HTMLElement): DOMRectReadOnly {
	for (const animation of node.getAnimations()) {
		if (animation instanceof CSSTransition) animation.finish();
	}

	return node.getBoundingClientRect();
}

/** Writes an item's projected offset and drag state while a drag is active. */
export function paintItem(node: HTMLElement, offset: Point, dragging: boolean): void {
	node.style.setProperty('--ui-sortable-x', `${offset.x}px`);
	node.style.setProperty('--ui-sortable-y', `${offset.y}px`);
	node.toggleAttribute('data-ui-sortable-dragging', dragging);
	node.toggleAttribute(
		'data-ui-sortable-displaced',
		!dragging && (offset.x !== 0 || offset.y !== 0)
	);
	node.removeAttribute('data-ui-sortable-target');
	node.removeAttribute('data-ui-sortable-placement');
}

/** Marks the item the active one will land next to: before it if there is one, else after. */
export function markTarget(before: HTMLElement | undefined, after: HTMLElement | undefined): void {
	const target = before ?? after;

	if (!target) return;

	target.setAttribute('data-ui-sortable-target', '');
	target.setAttribute('data-ui-sortable-placement', before ? 'before' : 'after');
}

/** Puts back an item's own offset variables and removes the drag state attributes. */
export function resetItem(node: HTMLElement, original: ReadonlyMap<string, InlineProperty>): void {
	for (const property of OFFSET_PROPERTIES) {
		const saved = original.get(property);

		if (saved?.value) node.style.setProperty(property, saved.value, saved.priority);
		else node.style.removeProperty(property);
	}

	node.removeAttribute('data-ui-sortable-dragging');
	node.removeAttribute('data-ui-sortable-displaced');
	node.removeAttribute('data-ui-sortable-target');
	node.removeAttribute('data-ui-sortable-placement');
}
