import { Input, type InputProps } from '@tosic/uikit-astro/field';
import { expect, within } from 'storybook/test';
import type { Meta, Story } from '../story.ts';

const meta: Meta<InputProps> = {
	title: 'Components/Input',
	component: Input,
	tags: ['autodocs'],
	argTypes: {
		value: { control: 'text' },
		placeholder: { control: 'text' },
		disabled: { control: 'boolean' }
	}
};

export default meta;

export const Placeholder: Story<InputProps> = {
	args: { name: 'email', type: 'email', placeholder: 'ada@example.com', 'aria-label': 'Email' }
};

export const WithValue: Story<InputProps> = {
	args: { name: 'account', value: 'Everyday account', 'aria-label': 'Account name' },
	play: async ({ args, canvasElement }) => {
		const input = within(canvasElement).getByRole('textbox', { name: 'Account name' });

		await expect(input).toHaveValue(args.value);
	}
};

export const Disabled: Story<InputProps> = {
	args: { value: 'Closed account', disabled: true, 'aria-label': 'Account name' },
	play: async ({ canvasElement }) => {
		const input = within(canvasElement).getByRole('textbox', { name: 'Account name' });

		await expect(input).toBeDisabled();
	}
};
