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
