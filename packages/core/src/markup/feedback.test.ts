import { describe, expect, it } from 'vitest';
import { announcementAttributes } from './feedback.js';

describe('announcementAttributes', () => {
	it('adds no attributes for none', () => {
		expect(announcementAttributes('none')).toEqual({});
	});

	it.each([
		['polite', 'status'],
		['assertive', 'alert']
	] as const)('makes a %s message an atomic %s region', (announcement, role) => {
		expect(announcementAttributes(announcement)).toEqual({
			role,
			'aria-live': announcement,
			'aria-atomic': 'true'
		});
	});
});
