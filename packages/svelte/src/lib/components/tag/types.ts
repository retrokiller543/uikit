import type { Snippet } from 'svelte';
import type { HTMLAttributes } from 'svelte/elements';

/** The tone a {@link Tag} has, exposed as its `data-variant`. */
export type TagVariant = 'neutral' | 'accent' | 'info' | 'success' | 'warning' | 'danger';

/** Native `<span>` attributes, minus `children`. They go to the root. */
type NativeRootProps = Omit<HTMLAttributes<HTMLSpanElement>, 'children'>;

/** Props every {@link Tag} takes, removable or not. */
type TagBaseProps = NativeRootProps & {
	/** The category or value the tag shows. */
	children: Snippet;
	/**
	 * The tone of the tag.
	 * @default 'neutral'
	 */
	variant?: TagVariant;
};

/** {@link Tag} props for a tag that cannot be removed. */
export type TagStaticProps = TagBaseProps & {
	/** Adds a remove button when set. */
	onremove?: undefined;
	/** Only a removable tag has a remove button to name. */
	removeLabel?: never;
};

/** {@link Tag} props for a tag with a remove button. */
export type TagRemovableProps = TagBaseProps & {
	/** Called when the remove button is activated. The tag does not remove itself: the source does. */
	onremove: (event: MouseEvent) => void;
	/** Accessible name of the remove button, such as `Remove Groceries`. Required with `onremove`. */
	removeLabel: string;
};

/** Props of {@link Tag}: `onremove` and `removeLabel` come together or not at all. */
export type TagProps = TagStaticProps | TagRemovableProps;
