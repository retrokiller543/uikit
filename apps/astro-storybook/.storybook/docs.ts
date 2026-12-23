/** What {@link listedBelowPrimary} reads of a story. */
type ListedStory = { id: string; componentId: string; tags: string[] };

/** The story on top of each component's Docs page, by component id. */
const primaries = new Map<string, string>();

/**
 * For `parameters.docs.stories.filter`: leaves the first story of a Docs page out of the list below
 * it, because the page already shows that story on top, and a second copy repeats its ids and form
 * control names. The filter gets one story at a time, in the order of the file, so the first one it
 * sees of a component is the one on top.
 */
export function listedBelowPrimary({ id, componentId, tags }: ListedStory): boolean {
	if (!primaries.has(componentId) && tags.includes('autodocs')) primaries.set(componentId, id);

	return primaries.get(componentId) !== id;
}
