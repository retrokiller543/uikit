import { afterEach, describe, expect, test } from 'vitest';
import { CollectionError } from '@tosic/uikit-core/collection';
import type { CollectionErrorCode } from '@tosic/uikit-core/collection';
import { columnSortId, isActivationTarget, validateColumns } from './columns.js';
import type { TableColumn } from './types.js';

let mounted: HTMLElement[] = [];

afterEach(() => {
	for (const element of mounted) {
		element.remove();
	}
	mounted = [];
});

function mountRow(markup: string, wrapper?: HTMLElement): HTMLElement {
	const row = document.createElement('div');
	row.innerHTML = markup;
	if (wrapper) {
		wrapper.append(row);
		document.body.append(wrapper);
		mounted.push(wrapper);
	} else {
		document.body.append(row);
		mounted.push(row);
	}
	return row;
}

function find(root: ParentNode, selector: string): Element {
	const element = root.querySelector(selector);
	if (!element) {
		throw new Error(`No element matches ${selector}.`);
	}
	return element;
}

function activationAt(target: EventTarget, row: HTMLElement, prevent = false): boolean {
	let activates = false;
	row.addEventListener(
		'click',
		(event) => {
			if (prevent) {
				event.preventDefault();
			}
			activates = isActivationTarget(event, row);
		},
		{ once: true }
	);
	target.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
	return activates;
}

function codeOf(run: () => unknown): CollectionErrorCode | undefined {
	try {
		run();
	} catch (error) {
		return error instanceof CollectionError ? error.code : undefined;
	}
	return undefined;
}

function column(id: string, sort?: true | string): TableColumn<unknown, string> {
	return { id, header: id, value: () => id, sort };
}

describe('validateColumns', () => {
	test('rejects an empty column id', () => {
		const columns = [{ id: '' }] as TableColumn<unknown, string>[];

		expect(codeOf(() => validateColumns(columns))).toBe('invalid-column');
	});

	test('rejects a repeated column id', () => {
		const columns = [column('a'), column('a')];

		expect(codeOf(() => validateColumns(columns))).toBe('duplicate-column');
	});

	test('accepts distinct non-empty column ids', () => {
		const columns = [column('a'), column('b')];

		expect(() => validateColumns(columns)).not.toThrow();
	});
});

describe('columnSortId', () => {
	test('sorts by the column id for sort true', () => {
		expect(columnSortId(column('balance', true))).toBe('balance');
	});

	test('sorts by the given string when sort names an id', () => {
		expect(columnSortId(column('amount', 'balance'))).toBe('balance');
	});

	test('returns undefined for a column that is not sortable', () => {
		expect(columnSortId(column('name'))).toBeUndefined();
	});
});

describe('isActivationTarget', () => {
	test('accepts a click on the text of a cell', () => {
		const row = mountRow('<span>Ada</span>');
		const text = find(row, 'span').firstChild as Node;

		expect(activationAt(text, row)).toBe(true);
	});

	test('accepts a click on an SVG element inside a cell', () => {
		const row = mountRow('<span><svg><circle r="4"></circle></svg></span>');
		const circle = find(row, 'circle');

		expect(activationAt(circle, row)).toBe(true);
	});

	test('rejects a click on a link inside the row', () => {
		const row = mountRow('<span><a href="#">Open</a></span>');

		expect(activationAt(find(row, 'a'), row)).toBe(false);
	});

	test('rejects a click on a button inside the row', () => {
		const row = mountRow('<button>Edit</button>');

		expect(activationAt(find(row, 'button'), row)).toBe(false);
	});

	test('rejects a click on a label inside the row', () => {
		const row = mountRow('<label>Name <span>Ada</span></label>');

		expect(activationAt(find(row, 'span'), row)).toBe(false);
	});

	test('rejects a click on a summary inside the row', () => {
		const row = mountRow('<details><summary><span>More</span></summary></details>');

		expect(activationAt(find(row, 'span'), row)).toBe(false);
	});

	test('rejects a click inside a data-no-row-open wrapper in the row', () => {
		const row = mountRow('<div data-no-row-open><span>Menu</span></div>');

		expect(activationAt(find(row, 'span'), row)).toBe(false);
	});

	test('rejects a click when data-no-row-open is on the row itself', () => {
		const row = mountRow('<span>Ada</span>');
		row.setAttribute('data-no-row-open', '');

		expect(activationAt(find(row, 'span'), row)).toBe(false);
	});

	test('accepts a click when data-no-row-open is on an ancestor outside the row', () => {
		const wrapper = document.createElement('section');
		wrapper.setAttribute('data-no-row-open', '');
		const row = mountRow('<span>Ada</span>', wrapper);

		expect(activationAt(find(row, 'span'), row)).toBe(true);
	});

	test('accepts a click inside a contenteditable false cell', () => {
		const row = mountRow('<span contenteditable="false">Ada</span>');

		expect(activationAt(find(row, 'span'), row)).toBe(true);
	});

	test('rejects a click inside an editable cell', () => {
		const row = mountRow('<span contenteditable="true">Ada</span>');

		expect(activationAt(find(row, 'span'), row)).toBe(false);
	});

	test('rejects a click whose default was prevented', () => {
		const row = mountRow('<span>Ada</span>');

		expect(activationAt(find(row, 'span'), row, true)).toBe(false);
	});
});
