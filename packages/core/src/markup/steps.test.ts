import { describe, expect, it } from 'vitest';
import { defaultStatusLabels, validateStepIds, validateSteps, type StepsItem } from './steps.js';

const step = (id: string, status: StepsItem['status'] = 'upcoming'): StepsItem => ({
	id,
	label: id,
	status
});

describe('defaultStatusLabels', () => {
	it('names every status in English', () => {
		expect(defaultStatusLabels).toEqual({
			complete: 'Complete',
			current: 'Current',
			upcoming: 'Upcoming',
			blocked: 'Blocked',
			invalid: 'Invalid',
			optional: 'Optional'
		});
	});
});

describe('validateStepIds', () => {
	it('returns the items it was given, an empty list included', () => {
		const items = [{ id: 'a' }, { id: 'b' }];

		expect(validateStepIds(items, 'StepFlow')).toBe(items);
		expect(validateStepIds([], 'StepFlow')).toEqual([]);
	});

	it.each([
		[[{ id: '' }], 'StepFlow step at index 0 must have a non-empty id.'],
		[[{ id: 'a' }, { id: 'a' }], 'StepFlow step id "a" must be unique.']
	])('rejects %j', (items, message) => {
		expect(() => validateStepIds(items, 'StepFlow')).toThrow(message);
	});
});

describe('validateSteps', () => {
	it('returns steps with at most one current step', () => {
		const steps = [step('a', 'complete'), step('b', 'current'), step('c')];

		expect(validateSteps(steps)).toBe(steps);
		expect(validateSteps([])).toEqual([]);
	});

	it('rejects a second current step', () => {
		expect(() => validateSteps([step('a', 'current'), step('b', 'current')])).toThrow(
			'Steps accepts at most one current step; received 2.'
		);
	});

	it('rejects a duplicate id', () => {
		expect(() => validateSteps([step('a'), step('a')])).toThrow(
			'Steps step id "a" must be unique.'
		);
	});
});
