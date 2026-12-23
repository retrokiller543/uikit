const COMPONENT_FILE = /\/components\/([^/]+)\/([^/]+)\.astro$/;

/**
 * Makes the snippet the framework writes for a story import the component the way an app does:
 * from its subpath of `@tosic/uikit-astro`, not from the `.astro` file. Imports of other files, such
 * as the templates of an example, stay.
 */
export function importFromPackage(code: string, moduleId = ''): string {
	const [, subpath, name] = COMPONENT_FILE.exec(moduleId) ?? [];

	return subpath
		? code.replace(
				`import ${name} from './${name}.astro';`,
				`import { ${name} } from '@tosic/uikit-astro/${subpath}';`
			)
		: code;
}
