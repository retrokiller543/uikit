/** The Docs source of an example made of several `.astro` files: each file under its name. */
export function exampleSource(files: Record<string, string>): string {
	return Object.entries(files)
		.map(([name, code]) => `<!-- ${name} -->\n${code.trim()}`)
		.join('\n\n');
}
