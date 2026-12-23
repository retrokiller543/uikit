import { describe, expect, it } from 'vitest';
import { fieldWiring, type FieldWiringState } from './forms.js';

const bare: FieldWiringState = {
	id: 'f',
	described: false,
	invalid: false,
	required: false,
	disabled: false
};

describe('fieldWiring', () => {
	it('gives a plain field only the control id', () => {
		const { descriptionId, errorsId, control } = fieldWiring(bare);

		expect(descriptionId).toBeUndefined();
		expect(errorsId).toBe('f-errors');
		expect(Object.entries(control).filter(([, value]) => value !== undefined)).toEqual([
			['id', 'f-control']
		]);
	});

	it('generates the control id for an empty one', () => {
		expect(fieldWiring({ ...bare, controlId: '' }).control.id).toBe('f-control');
	});

	it('describes an invalid control by its description and errors', () => {
		const { control } = fieldWiring({
			...bare,
			controlId: 'name',
			described: true,
			invalid: true,
			required: true,
			disabled: true
		});

		expect(control).toEqual({
			id: 'name',
			'aria-describedby': 'f-description f-errors',
			'aria-errormessage': 'f-errors',
			'aria-invalid': true,
			required: true,
			disabled: true
		});
	});
});
