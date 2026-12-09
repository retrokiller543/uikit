import { createRawSnippet } from 'svelte';
import { expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { expectContract } from '../../test/contract.js';
import ValidationSummary from './ValidationSummary.svelte';
import ValidationSummaryTestHost from './ValidationSummaryTestHost.svelte';

const issues = [
	{ targetId: 'account-name', label: 'Account name', message: 'Enter an account name.' },
	{ targetId: 'opening-balance', message: 'Enter a valid opening balance.' }
] as const;

test('renders nothing for an empty issue list', async () => {
	const screen = await render(ValidationSummary, { issues: [] });

	expect(screen.container.querySelector('[data-ui-validation-summary]')).toBeNull();
});

test('is a focusable, named alert listing every issue as a link', async () => {
	const screen = await render(ValidationSummary, { issues, class: 'consumer-summary' });
	const summary = screen.getByRole('alert');
	const element = summary.element();

	await expect.element(summary).toHaveAttribute('tabindex', '-1');
	await expect.element(summary).toHaveAttribute('data-issue-count', '2');
	await expect.element(summary).toHaveClass('consumer-summary', { exact: true });
	expect(element).not.toHaveAttribute('aria-live');
	expect(document.getElementById(element.getAttribute('aria-labelledby')!)).toHaveTextContent(
		'There are 2 problems'
	);
	expect(document.getElementById(element.getAttribute('aria-describedby')!)!.textContent).toMatch(
		/^Review the fields below/
	);
	expectContract(element, 'validation-summary');

	const links = screen.getByRole('link').all();

	expect(links).toHaveLength(2);
	await expect.element(links[0]).toHaveTextContent('Account name: Enter an account name.');
	await expect.element(links[0]).toHaveAttribute('href', '#account-name');
	await expect.element(links[1]).toHaveAttribute('href', '#opening-balance');
});

test('counts one issue in the singular and honours title, context and heading level', async () => {
	const screen = await render(ValidationSummary, { issues: [issues[1]] });

	await expect
		.element(screen.getByRole('heading', { level: 2 }))
		.toHaveTextContent('There is 1 problem');
	await screen.rerender({
		issues,
		title: 'Fix these',
		context: 'Nothing was saved.',
		headingLevel: 4
	});

	await expect.element(screen.getByRole('heading', { level: 4, name: 'Fix these' })).toBeVisible();
	await expect.element(screen.getByText('Nothing was saved.')).toBeVisible();
});

test('follows the issue list changing after mount', async () => {
	const screen = await render(ValidationSummary, { issues: [issues[0]] });

	await expect.element(screen.getByRole('link')).toHaveLength(1);
	await screen.rerender({ issues });
	await expect.element(screen.getByRole('alert')).toHaveAttribute('data-issue-count', '2');
	expect(screen.getByRole('link').all()).toHaveLength(2);
	await screen.rerender({ issues: [] });
	expect(screen.container.querySelector('[data-ui-validation-summary]')).toBeNull();
});

test('renders an issue snippet inside each link', async () => {
	const screen = await render(ValidationSummaryTestHost, { initialIssues: issues, custom: true });
	const link = screen.getByRole('link').first();

	await expect.element(link).toHaveTextContent('account-name needs attention');
	expectContract(document.querySelector('[data-ui-validation-summary]')!, 'validation-summary', {
		ignore: []
	});
});

test('does not move focus when issues appear or disappear', async () => {
	const screen = await render(ValidationSummaryTestHost);
	const outside = screen.getByRole('button', { name: 'Outside target' });

	(outside.element() as HTMLElement).focus();
	(screen.getByRole('button', { name: 'Show issues' }).element() as HTMLButtonElement).click();
	await expect.element(screen.getByRole('alert')).toBeInTheDocument();
	expect(document.activeElement).toBe(outside.element());
});

test('the navigator focuses the target and onnavigate reports success', async () => {
	const onnavigate = vi.fn();
	const screen = await render(ValidationSummaryTestHost, {
		initialIssues: [issues[0]],
		onnavigate
	});
	const link = screen.getByRole('link', { name: 'Account name: Enter an account name.' });

	await link.click();

	expect(document.activeElement).toBe(
		screen.getByRole('textbox', { name: 'Account name' }).element()
	);
	expect(onnavigate).toHaveBeenCalledOnce();
	expect(onnavigate.mock.calls[0][0]).toMatchObject({
		issue: issues[0],
		targetId: 'account-name',
		successful: true,
		currentTarget: link.element()
	});
	expect(onnavigate.mock.calls[0][0].originalEvent.defaultPrevented).toBe(true);
});

test('reports a missing target without throwing', async () => {
	const onnavigate = vi.fn();
	const missing = { targetId: 'missing-field', message: 'Correct this field.' };
	const screen = await render(ValidationSummaryTestHost, { initialIssues: [missing], onnavigate });

	await screen.getByRole('link', { name: 'Correct this field.' }).click();

	expect(onnavigate).toHaveBeenCalledWith(
		expect.objectContaining({ issue: missing, targetId: 'missing-field', successful: false })
	);
});

test('without a navigator the click keeps native fragment navigation and still reports', async () => {
	const onnavigate = vi.fn();
	const screen = await render(ValidationSummaryTestHost, {
		initialIssues: [issues[0]],
		withNavigator: false,
		onnavigate
	});

	await screen.getByRole('link').click();

	expect(onnavigate.mock.calls[0][0].successful).toBeUndefined();
	expect(onnavigate.mock.calls[0][0].originalEvent.defaultPrevented).toBe(false);
	history.replaceState(null, '', location.pathname + location.search);
});

test('focusSummary moves focus to the summary on request only', async () => {
	const screen = await render(ValidationSummaryTestHost, { initialIssues: issues });

	await screen.getByRole('button', { name: 'Focus summary' }).click();

	expect(document.activeElement).toBe(screen.getByRole('alert').element());
});

test('rebuilt but equal issues keep the same list items, so the alert is not re-announced', async () => {
	const screen = await render(ValidationSummary, { issues: issues.map((item) => ({ ...item })) });
	const before = [...document.querySelectorAll('[data-ui-validation-summary-issue]')];

	await screen.rerender({ issues: issues.map((item) => ({ ...item })) });
	const after = [...document.querySelectorAll('[data-ui-validation-summary-issue]')];

	expect(after).toHaveLength(2);
	expect(after[0]).toBe(before[0]);
	expect(after[1]).toBe(before[1]);
});

test('a snippet title renders inside the heading that names the alert', async () => {
	const title = createRawSnippet(() => ({ render: () => '<em>Fix these</em>' }));
	const screen = await render(ValidationSummary, { issues, title, headingLevel: 3 });

	await expect.element(screen.getByRole('heading', { level: 3 })).toHaveTextContent('Fix these');
	await expect.element(screen.getByRole('alert', { name: 'Fix these' })).toBeInTheDocument();
});
