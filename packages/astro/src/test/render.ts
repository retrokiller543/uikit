import {
	experimental_AstroContainer as AstroContainer,
	type ContainerRenderOptions
} from 'astro/container';
import { Window } from 'happy-dom';

/** An imported `.astro` component. */
export type Component = Parameters<AstroContainer['renderToString']>[0];

/**
 * Renders a component to HTML and parses it. Returns the `<body>` that holds it. Slots given in
 * `options` are HTML strings; for anything else, such as components or functions as children, write
 * a fixture in `src/test/fixtures/` and render that.
 */
export async function render(
	component: Component,
	options?: ContainerRenderOptions
): Promise<HTMLElement> {
	const container = await AstroContainer.create();
	const { document } = new Window();

	document.body.innerHTML = await container.renderToString(component, options);

	return document.body as unknown as HTMLElement;
}

/** Like {@link render}, but returns the component's root element, and throws when there is none. */
export async function renderRoot(
	component: Component,
	options?: ContainerRenderOptions
): Promise<Element> {
	const root = (await render(component, options)).firstElementChild;

	if (!root) throw new Error('renderRoot: the component rendered no element.');

	return root;
}

/** The ids in `body`, in document order. */
export function idsIn(body: Element): string[] {
	return [...body.querySelectorAll('[id]')].map((element) => element.id);
}
