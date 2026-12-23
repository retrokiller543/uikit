import { Textarea, type TextareaProps } from '@tosic/uikit-astro/textarea';
import type { Meta, Story } from '../story.ts';
import { expect, userEvent, within } from 'storybook/test';

const meta: Meta<TextareaProps> = {
	title: 'Components/Textarea',
	component: Textarea,
	tags: ['autodocs'],
	argTypes: {
		value: { control: 'text' },
		rows: { control: 'number' }
	}
};

export default meta;

export const Empty: Story<TextareaProps> = {
	args: {
		name: 'notes',
		rows: 4,
		placeholder: 'Add reconciliation notes',
		'aria-label': 'Notes'
	}
};

export const WithValue: Story<TextareaProps> = {
	args: { rows: 4, value: 'Checked against the statement.', 'aria-label': 'Notes' },
	play: async ({ args, canvasElement }) => {
		const textarea = within(canvasElement).getByRole('textbox', { name: 'Notes' });

		await expect(textarea).toHaveValue(args.value);
		await userEvent.type(textarea, ' Edited.');
		await expect(textarea).not.toHaveValue(args.value);
	}
};
