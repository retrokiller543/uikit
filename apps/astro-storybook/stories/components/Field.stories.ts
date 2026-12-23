import { Field, type FieldProps } from '@tosic/uikit-astro/field';
import { exampleSource } from '../source.ts';
import type { Meta, Story } from '../story.ts';
import { expect, within } from 'storybook/test';
import ControlsExample from './field/Controls.astro';
import controlsSource from './field/Controls.astro?raw';
import DisabledExample from './field/Disabled.astro';
import disabledSource from './field/Disabled.astro?raw';
import errorsSource from './field/Errors.astro?raw';
import LabelledExample from './field/Labelled.astro';
import labelledSource from './field/Labelled.astro?raw';
import WithErrorsExample from './field/WithErrors.astro';
import withErrorsSource from './field/WithErrors.astro?raw';

const meta: Meta<FieldProps> = {
	title: 'Components/Field',
	component: Field,
	tags: ['autodocs']
};

export default meta;

export const Labelled: Story<FieldProps> = {
	render: () => ({ component: LabelledExample }),
	parameters: { docs: { source: { code: labelledSource } } },
	play: async ({ canvasElement }) => {
		const input = within(canvasElement).getByRole('textbox', { name: 'Account name' });

		await expect(input).toHaveAccessibleDescription('Shown on statements.');
	}
};

export const WithErrors: Story<FieldProps> = {
	render: () => ({ component: WithErrorsExample }),
	parameters: {
		docs: {
			source: {
				code: exampleSource({
					'WithErrors.astro': withErrorsSource,
					'Errors.astro': errorsSource
				})
			}
		}
	},
	play: async ({ canvasElement }) => {
		const input = within(canvasElement).getByRole('textbox', { name: 'Account name' });

		await expect(input).toBeInvalid();
		await expect(input).toBeRequired();
		await expect(input).toHaveAccessibleDescription('Shown on statements. Enter an account name.');
	}
};

export const Disabled: Story<FieldProps> = {
	render: () => ({ component: DisabledExample }),
	parameters: { docs: { source: { code: disabledSource } } }
};

export const OtherControls: Story<FieldProps> = {
	render: () => ({ component: ControlsExample }),
	parameters: { docs: { source: { code: controlsSource } } }
};
