import { expectContract } from '@tosic/uikit-contract/testing';
import { expect, test } from 'vitest';
import FieldContent from '../../test/fixtures/FieldContent.astro';
import FieldErrors from '../../test/fixtures/FieldErrors.astro';
import FieldHost from '../../test/fixtures/FieldHost.astro';
import { expectForwarded } from '../../test/expect.js';
import { parts } from '../../test/parts.js';
import { render, renderRoot } from '../../test/render.js';
import { texts } from '../../test/text.js';

const issues = [{ message: 'Enter an email.' }, { message: 'Use at most 80 characters.' }];

/** The field and the elements it connects. */
async function renderField(props: Record<string, unknown> = {}, slots?: Record<string, string>) {
	const field = await renderRoot(FieldHost, { slots, props: { label: 'Email', ...props } });
	const part = (name: string) => field.querySelector(`[data-ui-field-${name}]`)!;
	const input = field.querySelector('input')!;
	const aria = () =>
		Object.fromEntries(
			input
				.getAttributeNames()
				.filter((name) => name.startsWith('aria-'))
				.map((name) => [name, input.getAttribute(name)])
		);

	return { field, part, input, aria };
}

test('hands the control the id its label points at', async () => {
	const { field, part, input, aria } = await renderField();

	expect(parts(field, 'field')).toEqual(['label', 'control']);
	expect(input.id).toMatch(/^ui-field-\d+-control$/);
	expect(part('label').getAttribute('for')).toBe(input.id);
	expect(texts([part('label')])).toEqual(['Email']);
	expect(input.getAttribute('type')).toBe('email');
	expect(input.hasAttribute('data-ui-input')).toBe(true);
	expect(input.hasAttribute('required')).toBe(false);
	expect(input.hasAttribute('disabled')).toBe(false);
	expect(aria()).toEqual({});
	expectContract(field, 'field');
});

test('describes the control by the description', async () => {
	const { field, part, aria } = await renderField({ description: 'Shown on statements.' });

	expect(parts(field, 'field')).toEqual(['label', 'control', 'description']);
	expect(texts([part('description')])).toEqual(['Shown on statements.']);
	expect(aria()).toEqual({ 'aria-describedby': part('description').id });
	expectContract(field, 'field');
});

test('takes the label and the description from slots', async () => {
	const { part } = await renderField(
		{ label: undefined },
		{ label: 'Work <em>email</em>', description: '<strong>Required</strong>' }
	);

	expect(part('label').querySelector('em')?.textContent).toBe('email');
	expect(part('description').querySelector('strong')?.textContent).toBe('Required');
});

test.each([
	[{}, { label: 'Email' }, 'Field: pass "label" as a prop or as a slot, not both.'],
	[{ label: undefined }, {}, 'Field: "label" is required.'],
	[{ label: '  ' }, {}, 'Field: "label" is required.'],
	[
		{ description: 'A' },
		{ description: 'B' },
		'Field: pass "description" as a prop or as a slot, not both.'
	]
])('throws for %o with the slots %o', async (props, slots, message) => {
	await expect(renderField(props, slots)).rejects.toThrow(message);
});

test('shows the issues and marks the control invalid', async () => {
	const { field, part, aria } = await renderField({
		issues,
		errors: FieldErrors,
		description: 'Shown on statements.'
	});
	const errors = part('errors');

	expect(errors.getAttribute('aria-live')).toBe('polite');
	expect(texts(errors.querySelectorAll('p'))).toEqual(issues.map((issue) => issue.message));
	expect(aria()).toEqual({
		'aria-invalid': 'true',
		'aria-errormessage': errors.id,
		'aria-describedby': `${part('description').id} ${errors.id}`
	});
	expect(field.hasAttribute('data-invalid')).toBe(true);
	expectContract(field, 'field');
});

test.each([[undefined], [[]]])('keeps an empty live region for the issues %o', async (none) => {
	const { field, part, aria } = await renderField({ issues: none, errors: FieldErrors });

	expect(part('errors').getAttribute('aria-live')).toBe('polite');
	expect(part('errors').childNodes).toHaveLength(0);
	expect(aria()).toEqual({});
	expect(field.hasAttribute('data-invalid')).toBe(false);
});

test('throws for issues without a template to show them', async () => {
	await expect(renderField({ issues })).rejects.toThrow(
		'Field: "issues" needs an "errors" template.'
	);
});

test('passes required and disabled on to the control', async () => {
	const { field, input } = await renderField({ required: true, disabled: true });

	expect(input.hasAttribute('required')).toBe(true);
	expect(input.hasAttribute('disabled')).toBe(true);
	expect(field.hasAttribute('data-required')).toBe(true);
	expect(field.hasAttribute('data-disabled')).toBe(true);
	expectContract(field, 'field');
});

test('starts its ids with an id of its own and takes a control id', async () => {
	const { part, input } = await renderField({
		id: 'contact',
		controlId: 'email',
		description: 'Shown on statements.',
		errors: FieldErrors,
		issues
	});

	expect(input.id).toBe('email');
	expect(part('label').getAttribute('for')).toBe('email');
	expect(part('description').id).toBe('contact-description');
	expect(part('errors').id).toBe('contact-errors');
});

test.each(['element', 'ignoring', 'beside-expression'])(
	'throws when no function takes the wiring: %s',
	async (kind) => {
		await expect(render(FieldContent, { props: { kind } })).rejects.toThrow(
			'Field: the content must be a function'
		);
	}
);

test('drops the markup beside the function, as Astro does', async () => {
	const field = await renderRoot(FieldContent, { props: { kind: 'beside-markup' } });
	const control = field.querySelector('[data-ui-field-control]')!;

	expect(control.querySelector('em')).toBeNull();
	expect(control.querySelector('input')?.id).toBe(field.querySelector('label')!.htmlFor);
});

test('throws without content', async () => {
	await expect(render(FieldContent, { props: { kind: 'none' } })).rejects.toThrow(
		'Field: content is required between its tags.'
	);
});

test('forwards class and attributes to the root and leaves slot out', async () => {
	await expectForwarded(FieldHost, { props: { label: 'Email' } });
});
