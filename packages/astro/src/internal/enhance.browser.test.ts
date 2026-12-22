import { afterEach, expect, test, vi } from 'vitest';
import { enhance } from './enhance.js';

let selectors = 0;

/** A selector no other test uses, because a selector is enhanced once per document. */
function setup() {
	const name = `data-enhance-${++selectors}`;
	const cleanup = vi.fn<(element: Element) => void>();
	const attachment = vi.fn((element: Element) => () => cleanup(element));
	const create = () => {
		const element = document.createElement('button');

		element.setAttribute(name, '');

		return element;
	};

	return { selector: `[${name}]`, attachment, cleanup, create };
}

/** Lets the mutation observers run, which were queued before this. */
const observed = () => new Promise((resolve) => setTimeout(resolve));

afterEach(() => document.body.replaceChildren());

test('attaches to elements already in the document', () => {
	const { selector, attachment, create } = setup();
	const element = create();

	document.body.append(element, document.createElement('button'));
	enhance(selector, attachment);

	expect(attachment.mock.calls).toEqual([[element]]);
});

test('attaches to elements added later, alone or inside other markup', async () => {
	const { selector, attachment, create } = setup();
	const alone = create();
	const nested = create();
	const wrapper = document.createElement('div');

	enhance(selector, attachment);
	wrapper.append(nested);
	document.body.append('text', alone, wrapper);
	await observed();

	expect(attachment.mock.calls).toEqual([[alone], [nested]]);
});

test('attaches to an element that an attachment inserts during the first pass', async () => {
	const { selector, attachment, create } = setup();
	const first = create();
	const inserted = create();

	document.body.append(first);
	attachment.mockImplementationOnce(() => {
		document.body.append(inserted);

		return () => {};
	});
	enhance(selector, attachment);
	await observed();

	expect(attachment.mock.calls).toEqual([[first], [inserted]]);
});

test('runs the cleanup when an element or its ancestor leaves, and attaches again on return', async () => {
	const { selector, attachment, cleanup, create } = setup();
	const element = create();
	const wrapper = document.createElement('div');

	wrapper.append(element);
	document.body.append(wrapper);
	enhance(selector, attachment);
	wrapper.remove();
	await observed();
	expect(cleanup.mock.calls).toEqual([[element]]);

	document.body.append(wrapper);
	await observed();
	expect(attachment).toHaveBeenCalledTimes(2);
	expect(cleanup).toHaveBeenCalledOnce();
});

test('follows a replaced body, as a page change by ClientRouter does', async () => {
	const { selector, attachment, cleanup, create } = setup();
	const before = create();
	const after = create();
	const body = document.createElement('body');

	document.body.append(before);
	enhance(selector, attachment);
	body.append(after);
	document.body.replaceWith(body);
	await observed();

	expect(cleanup.mock.calls).toEqual([[before]]);
	expect(attachment.mock.calls).toEqual([[before], [after]]);
});

test('keeps the attachment of a moved element and skips one that is already gone', async () => {
	const { selector, attachment, cleanup, create } = setup();
	const moved = create();
	const gone = create();
	const target = document.createElement('div');

	document.body.append(moved, target);
	enhance(selector, attachment);
	target.append(moved);
	document.body.append(gone);
	gone.remove();
	await observed();

	expect(attachment.mock.calls).toEqual([[moved]]);
	expect(cleanup).not.toHaveBeenCalled();
});

test('attaches once when a second copy of the script runs', async () => {
	const { selector, attachment, create } = setup();
	// @ts-expect-error TypeScript does not know the query, which makes Vite load a second instance.
	const copy: typeof import('./enhance.js') = await import('./enhance.js?copy');

	expect(copy.enhance).not.toBe(enhance);
	enhance(selector, attachment);
	copy.enhance(selector, attachment);
	document.body.append(create());
	await observed();

	expect(attachment).toHaveBeenCalledOnce();
});

test('reports an attachment that throws and still attaches to the next element', async () => {
	const { selector, attachment, create } = setup();
	const report = vi.spyOn(globalThis, 'reportError').mockImplementation(() => {});
	const error = new Error('broken');

	document.body.append(create(), create());
	attachment.mockImplementationOnce(() => {
		throw error;
	});
	enhance(selector, attachment);

	expect(report.mock.calls).toEqual([[error]]);
	expect(attachment).toHaveBeenCalledTimes(2);
	report.mockRestore();
});
