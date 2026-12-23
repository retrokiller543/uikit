import { expectContract } from '@tosic/uikit-contract/testing';
import { expect, test } from 'vitest';
import IssueText from '../../test/fixtures/IssueText.astro';
import { expectForwarded } from '../../test/expect.js';
import { render, renderRoot } from '../../test/render.js';
import { texts } from '../../test/text.js';
import { ValidationSummary, type ValidationSummaryIssue } from './index.js';

const issues: ValidationSummaryIssue[] = [
	{ targetId: 'name', label: 'Account name', message: 'Enter an account name.' },
	{ targetId: 'opening balance', message: 'Enter a valid balance.' }
];

/** The summary, its heading and its links. */
async function renderSummary(props: Record<string, unknown> = {}, slots?: Record<string, string>) {
	const summary = await renderRoot(ValidationSummary, { slots, props: { issues, ...props } });
	const title = summary.querySelector('[data-ui-validation-summary-title]')!;
	const links = [...summary.querySelectorAll('[data-ui-validation-summary-link]')];

	return { summary, title, links };
}

test('renders a focusable alert named by its heading, with a link per issue', async () => {
	const { summary, title, links } = await renderSummary();

	const context = summary.querySelector('[data-ui-validation-summary-context]')!;

	expect(summary.localName).toBe('section');
	expect(summary.getAttribute('role')).toBe('alert');
	expect(summary.getAttribute('tabindex')).toBe('-1');
	expect(summary.getAttribute('data-issue-count')).toBe('2');
	expect(title.localName).toBe('h2');
	expect(title.id).toMatch(/^ui-validation-summary-\d+-heading$/);
	expect(summary.getAttribute('aria-labelledby')).toBe(title.id);
	expect(summary.getAttribute('aria-describedby')).toBe(context.id);
	expect(texts([title])).toEqual(['There are 2 problems']);
	expect(texts([context])).toEqual(['Review the fields below and correct the highlighted issues.']);
	expect(links.map((link) => link.getAttribute('href'))).toEqual(['#name', '#opening%20balance']);
	expect(texts(links)).toEqual(['Account name: Enter an account name.', 'Enter a valid balance.']);
	expectContract(summary, 'validation-summary');
});

test('counts a single issue', async () => {
	const { title } = await renderSummary({ issues: [issues[0]] });

	expect(texts([title])).toEqual(['There is 1 problem']);
});

test('takes the context, the heading level and a title as a prop', async () => {
	const { summary, title } = await renderSummary({
		title: 'Check your answers',
		context: 'Two answers need a change.',
		headingLevel: 3
	});

	expect(title.localName).toBe('h3');
	expect(texts([title])).toEqual(['Check your answers']);
	expect(texts(summary.querySelectorAll('[data-ui-validation-summary-context]'))).toEqual([
		'Two answers need a change.'
	]);
});

test('takes a title with phrasing content from the slot', async () => {
	const { title } = await renderSummary({}, { title: 'Check <em>these</em>' });

	expect(title.querySelector('em')?.textContent).toBe('these');
});

test.each(['', '  '])('counts the issues for a blank title: %o', async (blank) => {
	const { title } = await renderSummary({ title: blank });

	expect(texts([title])).toEqual(['There are 2 problems']);
});

test('throws when the title is a prop and a slot', async () => {
	await expect(
		render(ValidationSummary, { slots: { title: 'A' }, props: { issues, title: 'B' } })
	).rejects.toThrow('ValidationSummary: pass "title" as a prop or as a slot, not both.');
});

test('fills the links with the issue template', async () => {
	const { summary, links } = await renderSummary({ issue: IssueText });

	expect(links.map((link) => link.querySelector('em')?.textContent)).toEqual([
		'name',
		'opening balance'
	]);
	expect(summary.querySelector('[data-ui-validation-summary-label]')).toBeNull();
	expectContract(summary, 'validation-summary');
});

test('renders nothing without issues', async () => {
	const body = await render(ValidationSummary, { props: { issues: [] } });

	expect(body.querySelector('section, [data-ui-validation-summary]')).toBeNull();
	expect(body.textContent?.trim()).toBe('');
});

test('forwards class and attributes to the root and leaves slot out', async () => {
	const summary = await expectForwarded(ValidationSummary, { props: { issues } });

	expect(summary.getAttribute('aria-labelledby')).toBe(`${summary.id}-heading`);
	expect(summary.getAttribute('aria-describedby')).toBe(`${summary.id}-context`);
});
