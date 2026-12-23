import { CheckboxGroup, type CheckboxGroupProps } from '@tosic/uikit-astro/checkbox-group';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { exampleSource } from '../source.ts';
import type { Meta, Story } from '../story.ts';
import channelSource from './checkbox-group/Channel.astro?raw';
import RequiredExample from './checkbox-group/Required.astro';
import requiredSource from './checkbox-group/Required.astro?raw';
import TemplatesExample from './checkbox-group/Templates.astro';
import templatesSource from './checkbox-group/Templates.astro?raw';

const meta: Meta<CheckboxGroupProps> = {
	title: 'Components/CheckboxGroup',
	component: CheckboxGroup,
	tags: ['autodocs'],
	argTypes: {
		legend: { control: 'text' },
		disabled: { control: 'boolean' }
	}
};

export default meta;

export const Channels: Story<CheckboxGroupProps> = {
	args: {
		id: 'channels',
		legend: 'Notify me by',
		name: 'channels',
		value: ['email'],
		options: [
			{ value: 'email', label: 'Email', description: 'Sent daily' },
			{ value: 'push', label: 'Push' },
			{ value: 'sms', label: 'SMS', disabled: true }
		]
	}
};

// The component's script sets `required`, and may still be loading when the play starts. The second
// group sits outside its form and starts checked, so a reset leaves it satisfied.
export const Required: Story<CheckboxGroupProps> = {
	render: () => ({ component: RequiredExample }),
	parameters: { docs: { source: { code: requiredSource } } },
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const form = canvasElement.querySelector('form')!;
		const group = (name: RegExp) => within(canvas.getByRole('group', { name }));
		const [alerts, reports] = [group(/Alerts/), group(/Reports/)];
		const email = alerts.getByRole<HTMLInputElement>('checkbox', { name: 'Email' });
		const report = reports.getByRole<HTMLInputElement>('checkbox', { name: 'Email' });
		const required = () =>
			canvas.getAllByRole<HTMLInputElement>('checkbox').map((box) => box.required);
		const initially = [true, true, false, false];
		const satisfied = [false, false, false, false];

		await waitFor(() => expect(required()).toEqual(initially));
		expect(form.checkValidity()).toBe(false);
		await userEvent.click(email);
		expect(required()).toEqual(satisfied);
		expect(form.checkValidity()).toBe(true);
		await userEvent.click(email);
		await userEvent.click(report);
		expect(required()).toEqual([true, true, true, true]);
		await userEvent.click(canvas.getByRole('button', { name: 'Reset' }));
		await waitFor(() => expect(required()).toEqual(initially));
		expect(report.checked).toBe(true);
	}
};

export const Templates: Story<CheckboxGroupProps> = {
	render: () => ({ component: TemplatesExample }),
	parameters: {
		docs: {
			source: {
				code: exampleSource({
					'Templates.astro': templatesSource,
					'Channel.astro': channelSource
				})
			}
		}
	}
};
