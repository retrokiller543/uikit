import type {
	ClassDoc,
	ComponentDoc,
	Doc,
	FunctionDoc,
	Inherited,
	ObjectDoc,
	OneOf,
	Row,
	UnionDoc
} from './api.ts';

// Markdown for the generated pages. Output is formatted by prettier afterwards, so this only has
// to produce correct Markdown, not tidy tables.

export const GENERATED =
	"<!-- Generated from this package's TypeScript declarations and Storybook stories. Do not edit by hand. -->";

export type Location = { page: string; heading: string };

/** The anchor GitHub gives a heading. */
export function slug(heading: string): string {
	return heading
		.toLowerCase()
		.replace(/[^\w\- ]/g, '')
		.replace(/ /g, '-');
}

const cell = (text: string) => text.replace(/\|/g, '\\|');
const code = (text: string) => (text ? `\`${cell(text)}\`` : '');

/** Replaces `{@link name text}` style inline tags with code, since Markdown has no such link. */
const links = (text: string) =>
	text.replace(/\{@(?:link|linkcode|linkplain)\s+([^}]*)\}/g, (_, body: string) => {
		const [target, label] = body.includes('|') ? body.split(/\|(.*)/s) : body.split(/\s+(.*)/s);
		return `\`${(label || target).trim()}\``;
	});

const SVELTE_FENCE = '```';

function fenceExample(text: string): string {
	return text.includes(SVELTE_FENCE) ? text : `${SVELTE_FENCE}svelte\n${text}\n${SVELTE_FENCE}`;
}

function renderFunction(doc: FunctionDoc | ClassDoc): string {
	const parts = [`### ${doc.heading}`, links(doc.description)];

	parts.push(['```ts', ...doc.signatures, '```'].join('\n'));

	const params = doc.tags.filter((tag) => tag.name === 'param');
	if (params.length > 0) {
		parts.push(
			[
				'**Parameters**',
				...params.map((tag) => `- ${code(tag.param ?? '')} ${links(tag.text)}`.trim())
			].join('\n\n')
		);
	}
	for (const tag of doc.tags.filter((tag) => tag.name === 'returns')) {
		parts.push(`**Returns:** ${links(tag.text)}`);
	}
	for (const tag of doc.tags.filter((tag) => tag.name === 'example')) {
		parts.push(`**Example**\n\n${fenceExample(tag.text.trim())}`);
	}
	for (const tag of doc.tags.filter((tag) => tag.name === 'deprecated')) {
		parts.push(`**Deprecated:** ${links(tag.text)}`.trim());
	}

	return parts.filter(Boolean).join('\n\n');
}

const renderClass = (doc: ClassDoc) =>
	[renderFunction(doc), table('Member', doc.rows)].filter(Boolean).join('\n\n');

function renderComponent(doc: ComponentDoc): string {
	return [`### ${doc.heading}`, doc.description, doc.props ? `**Props:** ${code(doc.props)}` : '']
		.filter(Boolean)
		.join('\n\n');
}

function table(header: string, rows: Row[]): string {
	if (rows.length === 0) return '';

	return [
		`| ${header} | Type | Default | Description |`,
		'| --- | --- | --- | --- |',
		...rows.map(
			(row) =>
				`| ${code(row.name)} | ${code(row.type)} | ${code(row.defaultValue)} | ${cell(links(row.description))} |`
		)
	].join('\n');
}

const inheritedText = ({ type, except }: Inherited) =>
	except.length > 0
		? `every ${code(type)} member except ${except.map(code).join(', ')}`
		: `every member of ${code(type)}`;

const oneOfText = (item: OneOf) =>
	'of' in item
		? `exactly one alternative of ${code(item.of)}`
		: `exactly one of ${item.among.map(code).join(' or ')}`;

function renderObject(doc: ObjectDoc): string {
	const inherits =
		doc.inherits.length > 0 ? `Also takes ${doc.inherits.map(inheritedText).join(' and ')}.` : '';
	const oneOf = (doc.oneOf ?? []).map((item) => `Takes ${oneOfText(item)}.`);

	return [
		`### ${doc.heading}`,
		links(doc.description),
		table(doc.header, doc.rows),
		inherits,
		...oneOf
	]
		.filter(Boolean)
		.join('\n\n');
}

function renderUnion(doc: UnionDoc): string {
	return [
		`### ${doc.heading}`,
		links(doc.description),
		'Exactly one of these alternatives applies.',
		...doc.alternatives.flatMap((rows, index) => [
			`**Alternative ${index + 1}**`,
			table('Member', rows)
		])
	]
		.filter(Boolean)
		.join('\n\n');
}

/** The body of an `## API` section. */
export function renderDocs(docs: Doc[]): string {
	return docs
		.map((doc) => {
			if (doc.kind === 'function') return renderFunction(doc);
			if (doc.kind === 'class') return renderClass(doc);
			if (doc.kind === 'component') return renderComponent(doc);
			if (doc.kind === 'object') return renderObject(doc);
			if (doc.kind === 'union') return renderUnion(doc);

			return [`### ${doc.heading}`, links(doc.description), '```ts\n' + doc.declaration + '\n```']
				.filter(Boolean)
				.join('\n\n');
		})
		.join('\n\n');
}

/** Declarations and members that have no description: `Name` and `Name.member`. */
export function findGaps(docs: Doc[]): string[] {
	const members = (doc: Doc): Row[] =>
		doc.kind === 'object' || doc.kind === 'class'
			? doc.rows
			: doc.kind === 'union'
				? doc.alternatives.flat()
				: [];

	return docs.flatMap((doc) => [
		...new Set([
			...(doc.description ? [] : [doc.name]),
			...members(doc)
				.filter((row) => !row.description)
				.map((row) => `${doc.name}.${row.name.replace(/\?$/, '')}`)
		])
	]);
}

/** What renderPage needs to write one story or reference page. */
export type PageInput = {
	title: string;
	imports: string[];
	docs: Doc[];
	/** Storybook's cleaned Markdown; reference pages have none. */
	storybook?: string;
	/** A line after the import paths, such as where the exports left off this page are documented. */
	note?: string;
};

export function renderPage({ title, imports, docs, storybook, note }: PageInput): string {
	const from = imports.map((path) => `\`${path}\``).join(', ');

	return [
		`# ${title}`,
		GENERATED,
		`The exports documented here come from ${from}.`,
		note,
		'## API',
		renderDocs(docs),
		storybook
	]
		.filter(Boolean)
		.join('\n\n');
}

export type ReadmeExport = {
	name: string;
	kind: string;
	/** The most specific entry that exports it. */
	from: string;
	at: Location;
};

export function renderReadme(entries: string[], exports: ReadmeExport[]): string {
	const rows = [...exports]
		.sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0))
		.map(
			(item) =>
				`| ${code(item.name)} | ${item.kind} | ${code(item.from)} | [${item.at.page.replace(/\.md$/, '')}](${item.at.page}#${slug(item.at.heading)}) |`
		);

	return [
		'# @tosic/uikit-svelte API documentation',
		GENERATED,
		'Headless Svelte 5 UI kit. Components ship behaviour, accessibility and markup, never a look: they mark their root and parts with `data-ui-*` attributes and their state with `data-*` attributes, and a theme styles those. The only CSS the package ships is structural.',
		'Each page below documents one component or attachment: its signatures, option tables, types and runnable examples. `reference/` holds the exports no example page covers.',
		'## Import paths',
		entries.map((path) => `- ${code(path)}`).join('\n'),
		'## Exports',
		['| Export | Kind | Import from | Documented in |', '| --- | --- | --- | --- |', ...rows].join(
			'\n'
		)
	].join('\n\n');
}
