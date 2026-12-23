import {
	ValidationSummary,
	type ValidationSummaryProps
} from '@tosic/uikit-astro/validation-summary';
import { exampleSource } from '../source.ts';
import type { Meta, Story } from '../story.ts';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import CustomContentExample from './validation-summary/CustomContent.astro';
import customContentSource from './validation-summary/CustomContent.astro?raw';
import issueSource from './validation-summary/Issue.astro?raw';
import FormExample from './validation-summary/Form.astro';
import formSource from './validation-summary/Form.astro?raw';

const meta: Meta<ValidationSummaryProps> = {
	title: 'Components/ValidationSummary',
	component: ValidationSummary,
	tags: ['autodocs'],
	argTypes: {
		title: { control: 'text' },
		context: { control: 'text' },
		headingLevel: { control: 'inline-radio', options: [2, 3, 4, 5, 6] }
	}
};

export default meta;

// The link names the element around the input, so only the component's script focuses the input,
// not the browser's own jump to a fragment. The script may still be loading when the play starts, and
// Storybook's `<base target="_parent">` would take an unhandled click out of the story, so the story
// stops that and clicks again.
export const FormWithNavigation: Story<ValidationSummaryProps> = {
	render: () => ({ component: FormExample }),
	parameters: { docs: { source: { code: formSource } } },
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const target = canvas.getByRole('textbox', { name: 'Opening balance' });

		canvasElement
			.querySelector('form')!
			.addEventListener('click', (event) => event.preventDefault());
		await waitFor(async () => {
			await userEvent.click(canvas.getByRole('link', { name: /Opening balance/ }));
			expect(document.activeElement).toBe(target);
		});
	}
};

export const CustomContent: Story<ValidationSummaryProps> = {
	render: () => ({ component: CustomContentExample }),
	parameters: {
		docs: {
			source: {
				code: exampleSource({
					'CustomContent.astro': customContentSource,
					'Issue.astro': issueSource
				})
			}
		}
	}
};
