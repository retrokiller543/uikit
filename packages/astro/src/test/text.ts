/** The text of each element, with runs of whitespace as one space, as a reader sees it. */
export const texts = (elements: Iterable<Element>): string[] =>
	[...elements].map((element) => element.textContent!.replace(/\s+/g, ' ').trim());
