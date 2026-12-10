import { render } from 'svelte/server';
import { expect, test } from 'vitest';
import StepFlowSsrTestHost from './StepFlowSsrTestHost.svelte';

test('the server renders the progress and exactly the first eligible panel', () => {
	const { body } = render(StepFlowSsrTestHost);

	expect(body).toContain('aria-label="Server setup"');
	expect(body).toContain('Server account');
	expect(body).not.toContain('Server review');
	expect(body).not.toContain('Server company');
	expect(body.match(/data-ui-step-flow-panel/g)).toHaveLength(1);
	expect(body).toMatch(/aria-current="step"[^>]*data-ui-steps-item/);
	expect(body).toContain('Step 1 of 2');
	expect(body).toMatch(/role="status"[^>]*data-ui-step-flow-status/);
});

test('the server renders the initial step, falling back when it is not eligible', () => {
	expect(render(StepFlowSsrTestHost, { props: { initialStep: 'review' } }).body).toContain(
		'Server review'
	);
	expect(render(StepFlowSsrTestHost, { props: { initialStep: 'company' } }).body).toContain(
		'Server account'
	);
});

test('the server rejects an unknown initial step', () => {
	expect(() => render(StepFlowSsrTestHost, { props: { initialStep: 'missing' } }).body).toThrow(
		'StepFlow initialStep "missing" does not exist.'
	);
});
