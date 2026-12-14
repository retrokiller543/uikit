import type ts from 'typescript';

// The documentation model: what the checker pass produces and render.ts prints.

export type Tag = { name: string; param?: string; text: string };
export type Row = { name: string; type: string; defaultValue: string; description: string };

type Base = { name: string; heading: string; description: string };
export type FunctionDoc = Base & { kind: 'function'; signatures: string[]; tags: Tag[] };
/** An exported class: its constructor signatures and parameters, then its public members. */
export type ClassDoc = Base & {
	kind: 'class';
	signatures: string[];
	tags: Tag[];
	rows: Row[];
};
/** A Svelte component; `props` names its `<Name>Props` type when the package exports one. */
export type ComponentDoc = Base & { kind: 'component'; props?: string };
/** A type written into a declaration whose members are not listed, such as HTML attributes. */
export type Inherited = { type: string; except: string[] };
/** A union written into an intersection: one named alias, or the alternatives written inline. */
export type OneOf = { of: string } | { among: string[] };
export type ObjectDoc = Base & {
	kind: 'object';
	header: 'Option' | 'Member';
	rows: Row[];
	inherits: Inherited[];
	/** Mutually exclusive alternatives the object is intersected with. */
	oneOf?: OneOf[];
};
/** A union whose alternatives are object literals, one member table each. */
export type UnionDoc = Base & { kind: 'union'; alternatives: Row[][] };
export type OtherDoc = Base & { kind: 'other'; declaration: string };
export type Doc = FunctionDoc | ClassDoc | ComponentDoc | ObjectDoc | UnionDoc | OtherDoc;

export type EntryInput = { specifier: string; file: string };
export type Entry = EntryInput & {
	exports: Map<string, ts.Symbol>;
	/** Component exports and the `.svelte` file each comes from. */
	components: Map<string, string>;
};
/** Public names to document: value exports (functions, constants and components) and types. */
export type Roots = { values: string[]; types: string[] };

export type Api = {
	entries: Entry[];
	/** The most specific entry exporting each public name (the root entry comes last). */
	home: Map<string, Entry>;
	/** Whether a public export is a function, a component, a constant, a class, a type, or none of them. */
	kind(name: string): 'function' | 'component' | 'constant' | 'class' | 'type' | undefined;
	/**
	 * Documents the named public exports plus every own type reachable from them. The exports of
	 * the `exclude` entries are neither documented nor followed to reach other types.
	 */
	document(roots: Roots, exclude?: readonly string[]): Doc[];
};

export type ApiOptions = {
	entries: EntryInput[];
	host?: ts.CompilerHost;
	/** Whether a file is part of our own packages, so its declarations are documented. */
	isOwn?: (fileName: string) => boolean;
};
