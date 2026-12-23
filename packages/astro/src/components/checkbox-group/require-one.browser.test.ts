import { afterEach, expect, test } from 'vitest';
import { requireOne } from './require-one.js';

/** A task queued after a reset, by which time the attachment has read the boxes again. */
const nextTask = () => new Promise((resolve) => setTimeout(resolve));

/**
 * A group with one box in a form of its own, attached, and then given a `required` the attachment
 * would take away, so that any later write by it shows.
 */
function setup() {
	const form = document.createElement('form');
	const other = document.createElement('form');
	const group = document.createElement('fieldset');
	const box = document.createElement('input');

	box.type = 'checkbox';
	box.defaultChecked = true;
	box.setAttribute('data-ui-checkbox-group-input', '');
	group.append(box);
	form.append(group);
	document.body.append(form, other);

	const cleanup = requireOne(group) as () => void;

	box.required = true;

	return { form, other, box, cleanup };
}

afterEach(() => document.body.replaceChildren());

test('ignores the reset of another form', async () => {
	const { other, box } = setup();

	other.reset();
	await nextTask();

	expect(box.required).toBe(true);
});

test('leaves required alone on a change or a reset after the cleanup', async () => {
	const { form, box, cleanup } = setup();

	cleanup();
	box.click();
	box.click();
	expect(box.required).toBe(true);

	form.reset();
	await nextTask();

	expect(box.required).toBe(true);
});

test('leaves required alone when cleaned up right after a reset', async () => {
	const { form, box, cleanup } = setup();

	form.reset();
	cleanup();
	await nextTask();

	expect(box.required).toBe(true);
});
