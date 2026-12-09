import type { Snippet } from 'svelte';
import type { HTMLAttributes } from 'svelte/elements';

/**
 * Where the consumer's query stands. `initial` and `pending` show the pending template,
 * `refreshing` shows the stale content (with `retainStale`) or the pending template again.
 */
export type QueryStatus = 'initial' | 'pending' | 'ready' | 'refreshing' | 'empty' | 'error';

/** The surface a pending template should imitate. */
export type PendingKind = 'rows' | 'cards' | 'form';

/** What the `pending` snippet receives: the geometry of the surface it stands in for. */
export type PendingGeometry = {
	/** The shape of the eventual surface. */
	kind: PendingKind;
	/** How many rows or cards to draw, at least 1. */
	count: number;
};

/** Native `<div>` attributes, minus those the region owns. */
type NativeQueryStateProps = Omit<
	HTMLAttributes<HTMLDivElement>,
	'children' | 'role' | 'aria-label' | 'aria-labelledby' | 'aria-busy'
>;

/** Props of {@link QueryState}. Other attributes, `class` included, go to the region `<div>`. */
export type QueryStateProps = NativeQueryStateProps & {
	/** Controlled state. Fetching, retrying and moving between states stay with the consumer. */
	state: QueryStatus;
	/** Accessible name of the affected region. It stays the same in every state. */
	label: string;
	/** Placeholder for the surface while it loads. It is decorative, so it is hidden and inert. */
	pending?: Snippet<[PendingGeometry]>;
	/** Optional cue shown while stale content is refreshed. It is decorative, so it is hidden and inert. */
	refreshing?: Snippet;
	/** Shown when the result is empty. */
	empty?: Snippet;
	/** Shown when the query failed, above the retry button. */
	error?: Snippet;
	/** The loaded content. */
	children?: Snippet;
	/**
	 * Keeps the loaded content mounted, with its scroll position, while `state` is `refreshing`.
	 * @default false
	 */
	retainStale?: boolean;
	/**
	 * Shape handed to `pending`.
	 * @default 'rows'
	 */
	pendingKind?: PendingKind;
	/**
	 * Count handed to `pending`, floored and clamped to at least 1.
	 * @default 3
	 */
	pendingCount?: number;
	/** Called when the retry button is activated. Without it no button renders. */
	onretry?: () => void;
	/**
	 * Text of the retry button.
	 * @default 'Try again'
	 */
	retryLabel?: string;
	/** Politely announced when `state` becomes `error`. */
	errorAnnouncement?: string;
	/** Politely announced when `state` becomes `ready`. */
	completeAnnouncement?: string;
};
