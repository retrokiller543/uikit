/** What the manager page holds of the `refs` in `main.ts`. The manager reads it after this file. */
type ManagerGlobals = typeof globalThis & { REFS?: { astro?: { url: string } } };

/**
 * Makes the browser load a ref from the host name this Storybook was opened with. `main.ts` names
 * it on localhost, which on another computer means that computer.
 */
function followOpenedHost(ref: { url: string }): void {
	const url = new URL(ref.url);

	url.hostname = window.location.hostname;
	ref.url = url.origin;
}

const astro = (globalThis as ManagerGlobals).REFS?.astro;

if (astro) followOpenedHost(astro);
