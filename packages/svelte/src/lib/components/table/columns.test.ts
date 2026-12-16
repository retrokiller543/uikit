import { afterEach, describe, expect, test } from 'vitest';
import { errorCodeOf } from '../../test/collection-fixtures.svelte.js';
import { columnSortId, opensRow, validateColumns } from './columns.js';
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
	const parent = wrapper ?? row;

	row.setAttribute('data-ui-table-row', '');
	row.setAttribute('data-activatable', '');
	row.innerHTML = markup;
	wrapper?.append(row);
	document.body.append(parent);
	mounted.push(parent);

	return row;
}

function find(root: ParentNode, selector: string): Element {
	const element = root.querySelector(selector);

	if (!element) {
		throw new Error(`No element matches ${selector}.`);
	}

	return element;
}

function opensAt(target: EventTarget, row: HTMLElement, prevent = false): boolean {
	let opens = false;

	row.addEventListener(
		'click',
		(event) => {
			if (prevent) {
				event.preventDefault();
			}

			opens = opensRow(event, row);
		},
		{ once: true }
	);
	target.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));

	return opens;
}

function column(id: string, sort?: true | string): TableColumn<unknown, string> {
	return { id, header: id, value: () => id, sort };
}

describe('validateColumns', () => {
	test('rejects an empty column id', () => {
		const columns = [{ id: '' }] as TableColumn<unknown, string>[];

		expect(errorCodeOf(() => validateColumns(columns))).toBe('invalid-column');
	});

	test('rejects a repeated column id', () => {
		const columns = [column('a'), column('a')];

		expect(errorCodeOf(() => validateColumns(columns))).toBe('duplicate-column');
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

describe('opensRow', () => {
	test('accepts a click on the text of a cell', () => {
		const row = mountRow('<span>Ada</span>');
		const text = find(row, 'span').firstChild as Node;

		expect(opensAt(text, row)).toBe(true);
	});

	test('accepts a click on an SVG element inside a cell', () => {
		const row = mountRow('<span><svg><circle r="4"></circle></svg></span>');
		const circle = find(row, 'circle');

		expect(opensAt(circle, row)).toBe(true);
	});

	test('rejects a click on a link inside the row', () => {
		const row = mountRow('<span><a href="#">Open</a></span>');

		expect(opensAt(find(row, 'a'), row)).toBe(false);
	});

	test('rejects a click on a button inside the row', () => {
		const row = mountRow('<button>Edit</button>');

		expect(opensAt(find(row, 'button'), row)).toBe(false);
	});

	test('rejects a click on a label inside the row', () => {
		const row = mountRow('<label>Name <span>Ada</span></label>');

		expect(opensAt(find(row, 'span'), row)).toBe(false);
	});

	test('rejects a click on a summary inside the row', () => {
		const row = mountRow('<details><summary><span>More</span></summary></details>');

		expect(opensAt(find(row, 'span'), row)).toBe(false);
	});

	test('rejects a click inside a data-no-row-open wrapper in the row', () => {
		const row = mountRow('<div data-no-row-open><span>Menu</span></div>');

		expect(opensAt(find(row, 'span'), row)).toBe(false);
	});

	test('accepts a click inside a data-no-row-open false wrapper in the row', () => {
		const row = mountRow('<div data-no-row-open="false"><span>Menu</span></div>');

		expect(opensAt(find(row, 'span'), row)).toBe(true);
	});

	test('rejects a click when data-no-row-open is on the row itself', () => {
		const row = mountRow('<span>Ada</span>');
		row.setAttribute('data-no-row-open', '');

		expect(opensAt(find(row, 'span'), row)).toBe(false);
	});

	test('accepts a click when data-no-row-open is on an ancestor outside the row', () => {
		const wrapper = document.createElement('section');
		wrapper.setAttribute('data-no-row-open', '');
		const row = mountRow('<span>Ada</span>', wrapper);

		expect(opensAt(find(row, 'span'), row)).toBe(true);
	});

	test('accepts a click inside a contenteditable false cell', () => {
		const row = mountRow('<span contenteditable="false">Ada</span>');

		expect(opensAt(find(row, 'span'), row)).toBe(true);
	});

	test('rejects a click inside an editable cell', () => {
		const row = mountRow('<span contenteditable="true">Ada</span>');

		expect(opensAt(find(row, 'span'), row)).toBe(false);
	});

	test('rejects a click whose default was prevented', () => {
		const row = mountRow('<span>Ada</span>');

		expect(opensAt(find(row, 'span'), row, true)).toBe(false);
	});

	test.each([
		['an element with an interactive role', '<div role="option"><span>Euro</span></div>'],
		['a tree item', '<div role="treeitem"><span>Euro</span></div>'],
		['a search box', '<div role="searchbox"><span>Euro</span></div>'],
		['a popover', '<div popover><span>Panel</span></div>'],
		['a dialog', '<dialog><span>Panel</span></dialog>']
	])('rejects a click inside %s', (_name, markup) => {
		const row = mountRow(markup);

		expect(opensAt(find(row, 'span'), row)).toBe(false);
	});

	test('rejects a click on the dialog itself, as a backdrop click targets it', () => {
		const row = mountRow('<dialog></dialog>');

		expect(opensAt(find(row, 'dialog'), row)).toBe(false);
	});

	test.each([
		'alertdialog',
		'dialog',
		'grid',
		'group',
		'listbox',
		'menu',
		'menubar',
		'radiogroup',
		'scrollbar',
		'tablist',
		'toolbar',
		'tree',
		'treegrid'
	])('rejects a click on the empty space of a %s', (role) => {
		const row = mountRow(`<div role="${role}"></div>`);

		expect(opensAt(find(row, 'div'), row)).toBe(false);
	});

	test.each([
		['a fieldset', 'fieldset', '<fieldset></fieldset>'],
		['an audio player', 'audio', '<audio controls></audio>'],
		['a video player', 'video', '<video controls></video>']
	])('rejects a click on %s', (_name, selector, markup) => {
		const row = mountRow(markup);

		expect(opensAt(find(row, selector), row)).toBe(false);
	});

	test('accepts a click on a video without controls', () => {
		const row = mountRow('<video></video>');

		expect(opensAt(find(row, 'video'), row)).toBe(true);
	});

	test('rejects a click on a nested table row, which handles its own click', () => {
		const row = mountRow('<div data-ui-table-row data-activatable><span>Inner</span></div>');

		expect(opensAt(find(row, 'span'), row)).toBe(false);
	});

	test('accepts a click in a nested row that is not activatable', () => {
		const row = mountRow('<div data-ui-table-row><span>Inner</span></div>');

		expect(opensAt(find(row, 'span'), row)).toBe(true);
	});

	test('accepts a click on the activation button of the row', () => {
		const row = mountRow('<button data-ui-table-activate></button>');

		expect(opensAt(find(row, 'button'), row)).toBe(true);
	});

	test('rejects a click on a button that removed itself before the row saw the event', () => {
		const row = mountRow('<button>Edit</button>');
		const button = find(row, 'button');

		button.addEventListener('click', () => button.remove());

		expect(opensAt(button, row)).toBe(false);
	});
});
