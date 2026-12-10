import type { Snippet } from 'svelte';
import type { HTMLAttributes } from 'svelte/elements';
import type { AccessibleName } from '../../utils/index.js';

/**
 * Where the consumer's query stands. `initial` and `pending` show the pending template and are
 * busy; `refreshing` shows the stale content (with `retainStale`) or the pending template again.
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
	'children' | 'role' | 'tabindex' | 'aria-label' | 'aria-labelledby' | 'aria-busy'
>;

/**
 * An optional name. Named, the `<div>` is a `region` landmark; unnamed it has no role. Giving both
 * `aria-label` and `aria-labelledby` is a type error.
 */
type OptionalName =
	| AccessibleName
	| {
			/** Not named: the element has no role and is not a landmark. */
			'aria-label'?: never;
			/** Not named: the element has no role and is not a landmark. */
			'aria-labelledby'?: never;
	  };

/** Props of {@link QueryState}. Other attributes, `class` included, go to the region `<div>`. */
export type QueryStateProps = NativeQueryStateProps &
	OptionalName & {
		/** Controlled state. Fetching, retrying and moving between states stay with the consumer. */
		state: QueryStatus;
		/** Placeholder for the surface while it loads. It is decorative, so it is hidden and inert. */
		pending?: Snippet<[PendingGeometry]>;
		/** Optional cue shown while stale content is refreshed. It is decorative, so it is hidden and inert. */
		refreshing?: Snippet;
		/** Shown when the result is empty. */
		empty?: Snippet;
		/** Shown when the query failed, above the retry button. Pass it whenever you pass `onretry`. */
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
		/** Politely announced when `state` becomes `ready` or `empty`. */
		completeAnnouncement?: string;
	};
