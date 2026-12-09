import type { Snippet } from 'svelte';

/** A prop that takes either a plain string label or a snippet for custom content. */
export type SnippetOrLabel = Snippet | string;

type AtLeastOne<T, Keys extends keyof T = keyof T> = Keys extends keyof T
	? Required<Pick<T, Keys>> & Partial<Omit<T, Keys>>
	: never;
