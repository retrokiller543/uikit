import { serverIslandRoutePrefix } from 'astro:config/client';

/** The ids handed out while answering one request. */
type RequestIds = {
	/** Start of every id. */
	prefix: string;
	/** How many ids each name has so far. */
	counts: Map<string, number>;
};

const idsByRequest = new WeakMap<Request, RequestIds>();

/**
 * An id for an element of a component, unique in the page: `ui-<name>-<number>`, counted per
 * request, so building a page again gives the same HTML. Pass `Astro.request`.
 *
 * A server island is its own request but ends up in the page that asked for it, so its ids also get
 * a random part. A partial page (`export const partial = true`) cannot be recognised: components on
 * it need an explicit id.
 *
 * @example
 * const { id = uid(Astro.request, 'field'), ...rest } = Astro.props;
 */
export function uid(request: Request, name: string): string {
	let ids = idsByRequest.get(request);

	if (!ids) {
		ids = { prefix: isServerIsland(request) ? `ui-${randomPart()}` : 'ui', counts: new Map() };
		idsByRequest.set(request, ids);
	}

	const count = (ids.counts.get(name) ?? 0) + 1;

	ids.counts.set(name, count);

	return `${ids.prefix}-${name}-${count}`;
}

/** The app's `base` comes before the prefix, so the prefix can be anywhere in the path. */
function isServerIsland(request: Request): boolean {
	return new URL(request.url).pathname.includes(serverIslandRoutePrefix);
}

function randomPart(): string {
	return crypto.randomUUID().slice(0, 8);
}
