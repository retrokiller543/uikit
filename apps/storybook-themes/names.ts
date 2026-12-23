/** `page-header` as `PageHeader`: the name of a component's stories file from that of its subpath. */
export function pascalCase(kebab: string): string {
	return kebab.replace(/(?:^|-)(\w)/g, (_, letter: string) => letter.toUpperCase());
}
