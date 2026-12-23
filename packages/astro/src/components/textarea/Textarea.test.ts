import { expectContract } from '@tosic/uikit-contract/testing';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { expect, test } from 'vitest';
import { expectForwarded } from '../../test/expect.js';
import { render, renderRoot } from '../../test/render.js';
import { Textarea } from './index.js';

/** The text area and the text a browser shows in it. */
async function renderTextarea(props: Record<string, unknown> = {}) {
	const textarea = (await renderRoot(Textarea, { props })) as HTMLTextAreaElement;

	return { textarea, text: textarea.textContent };
}

test('renders a native textarea that keeps its attributes', async () => {
	const { textarea } = await renderTextarea({ name: 'notes', rows: 4, placeholder: 'Add notes' });

	expect(textarea.localName).toBe('textarea');
	expect(textarea.getAttribute('name')).toBe('notes');
	expect(textarea.getAttribute('rows')).toBe('4');
	expect(textarea.getAttribute('placeholder')).toBe('Add notes');
	expectContract(textarea, 'textarea');
});

test.each([
	[undefined, ''],
	['', ''],
	['0', '0'],
	['  Two spaces', '  Two spaces'],
	['</textarea><b>bold</b>', '</textarea><b>bold</b>']
])('holds the initial value %o as its text', async (value, expected) => {
	const { textarea, text } = await renderTextarea({ value });

	expect(text).toBe(expected);
	expect(textarea.hasAttribute('value')).toBe(false);
	expect(textarea.children).toHaveLength(0);
});

// Read from the HTML itself, since happy-dom keeps the line break a browser drops.
test.each(['\nSecond line', '\r\nSecond line'])(
	'writes a line break before the value %j, which the parser drops',
	async (value) => {
		const container = await AstroContainer.create();
		const html = await container.renderToString(Textarea, { props: { value } });

		expect(html).toContain(`>\n${value}</textarea>`);
	}
);

test('throws for content between its tags', async () => {
	await expect(render(Textarea, { slots: { default: 'kept text' } })).rejects.toThrow(
		'Textarea: pass the text as "value", not between its tags.'
	);
});

test('forwards class and attributes to the textarea and leaves slot out', async () => {
	await expectForwarded(Textarea);
});
