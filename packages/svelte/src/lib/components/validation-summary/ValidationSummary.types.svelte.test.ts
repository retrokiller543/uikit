import type { Snippet } from 'svelte';
import { expect, expectTypeOf, test } from 'vitest';
import type { FieldIssue } from '../field/types.js';
import type { ValidationSummaryIssue, ValidationSummaryProps } from './types.js';

test('issues align with Field issues and need a target', () => {
	expectTypeOf<ValidationSummaryIssue>().toExtend<FieldIssue>();
	expectTypeOf({ targetId: 'name', message: 'Enter a name.' }).toExtend<ValidationSummaryIssue>();
	expectTypeOf({ message: 'Enter a name.' }).not.toExtend<ValidationSummaryIssue>();
	expect(true).toBe(true);
});

test('keeps data-driven authoring and the alert semantics', () => {
	({
		issues: [],
		headingLevel: 3,
		id: 'errors',
		title: 'Errors'
	}) satisfies ValidationSummaryProps;
	({ issues: [], title: {} as Snippet }) satisfies ValidationSummaryProps;

	// @ts-expect-error The heading always names the alert.
	({ issues: [], 'aria-label': 'Errors' }) satisfies ValidationSummaryProps;

	// @ts-expect-error The summary owns its alert role.
	({ issues: [], role: 'status' }) satisfies ValidationSummaryProps;
	// @ts-expect-error Heading levels start at 2.
	({ issues: [], headingLevel: 1 }) satisfies ValidationSummaryProps;
	// @ts-expect-error The issues own the structure: no children.
	({ issues: [], children: {} as Snippet }) satisfies ValidationSummaryProps;
	expect(true).toBe(true);
});
