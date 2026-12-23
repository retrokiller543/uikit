import { Checkbox, type CheckboxProps } from '@tosic/uikit-astro/checkbox';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import type { Meta, Story } from '../story.ts';
import IndeterminateExample from './checkbox/Indeterminate.astro';
import indeterminateSource from './checkbox/Indeterminate.astro?raw';
import StatesExample from './checkbox/States.astro';
import statesSource from './checkbox/States.astro?raw';

const meta: Meta<CheckboxProps> = {
	title: 'Components/Checkbox',
	component: Checkbox,
	tags: ['autodocs'],
	argTypes: {
		label: { control: 'text' },
		description: { control: 'text' },
		checked: { control: 'boolean' },
		disabled: { control: 'boolean' }
	}
};

export default meta;

export const Described: Story<CheckboxProps> = {
	args: {
		name: 'terms',
		value: 'accepted',
		label: 'Accept the terms',
		description: 'Required before the account can be created.'
	}
};

export const States: Story<CheckboxProps> = {
	render: () => ({ component: StatesExample }),
	parameters: { docs: { source: { code: statesSource } } }
};

// The component's script sets the mixed state, and may still be loading when the play starts. A
// reset restores checkedness but not the mixed state the user cleared.
export const Indeterminate: Story<CheckboxProps> = {
	render: () => ({ component: IndeterminateExample }),
	parameters: { docs: { source: { code: indeterminateSource } } },
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const box = canvas.getByRole<HTMLInputElement>('checkbox', { name: 'Select all rows' });

		await waitFor(() => expect(box.indeterminate).toBe(true));
		await userEvent.click(box);
		expect(box.indeterminate).toBe(false);
		expect(box.checked).toBe(true);
		await userEvent.click(canvas.getByRole('button', { name: 'Reset' }));
		expect(box.checked).toBe(false);
		expect(box.indeterminate).toBe(false);
	}
};
