/** State a collection item snippet receives about the item it renders. */
export type CollectionItemState = {
	/** True when this is the collection's active (highlighted) item. */
	active: boolean;
	/** True when the item cannot be activated or selected. */
	disabled: boolean;
};

/** State for items of a selectable collection: the collection state plus whether the item is selected. */
export type SelectableItemState = CollectionItemState & {
	/** True when the item is part of the current selection. */
	selected: boolean;
};
