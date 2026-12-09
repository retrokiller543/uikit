/**
 * A function run when an element mounts, returning an optional cleanup run when it unmounts.
 *
 * Structurally identical to Svelte's `Attachment`, so every core attachment can be used with
 * `{@attach}` directly and called by hand from plain DOM code such as an Astro controller.
 */
export type Attachment<T extends EventTarget = Element> = (element: T) => void | (() => void);
