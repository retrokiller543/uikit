const LOCAL_IMPORT = /^import (\w+) from '\.\/\w+\.astro';$/m;
const COMPONENT_DIRECTORY = /\/components\/([^/]+)\/[^/]+\.astro$/;

/**
 * Makes the snippet the framework writes for a story import the component the way an app does:
 * from its subpath of `@tosic/uikit-astro`, not from the `.astro` file.
 */
export function importFromPackage(code: string, moduleId = ''): string {
	const subpath = COMPONENT_DIRECTORY.exec(moduleId)?.[1];

	return subpath
		? code.replace(LOCAL_IMPORT, `import { $1 } from '@tosic/uikit-astro/${subpath}';`)
		: code;
}
