import { Select, type SelectProps } from '@tosic/uikit-astro/select';
import type { Meta, Story } from '../story.ts';
import { expect, fn, userEvent, within } from 'storybook/test';
import GroupsExample from './select/Groups.astro';
import groupsSource from './select/Groups.astro?raw';
import RequiredExample from './select/Required.astro';
import requiredSource from './select/Required.astro?raw';

const options = [
	{ value: 'sek', label: 'Swedish krona' },
	{ value: 'eur', label: 'Euro' },
	{ value: 'gbp', label: 'Pound', disabled: true }
];

const meta: Meta<SelectProps> = {
	title: 'Components/Select',
	component: Select,
	tags: ['autodocs'],
	argTypes: {
		value: { control: 'select', options: ['sek', 'eur'] },
		placeholder: { control: 'text' }
	}
};

export default meta;

export const Default: Story<SelectProps> = {
	args: { name: 'currency', value: 'eur', options, 'aria-label': 'Currency' }
};

export const OptionGroups: Story<SelectProps> = {
	render: () => ({ component: GroupsExample }),
	parameters: { docs: { source: { code: groupsSource } } }
};

export const PlaceholderAndRequired: Story<SelectProps> = {
	render: () => ({ component: RequiredExample }),
	parameters: { docs: { source: { code: requiredSource } } },
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const select = canvas.getByRole<HTMLSelectElement>('combobox', { name: 'Currency' });
		const form = canvasElement.querySelector('form')!;
		const submit = canvas.getByRole('button', { name: 'Submit' });
		const submitted = fn();
		const color = () => getComputedStyle(select).color;
		const placeholderColor = color();

		form.addEventListener('submit', (event) => {
			event.preventDefault();
			submitted(new FormData(form).get('currency'));
		});

		await expect(select).toHaveValue('');
		await userEvent.click(submit);
		await expect(submitted).not.toHaveBeenCalled();

		await userEvent.selectOptions(select, 'eur');
		await expect(color()).not.toBe(placeholderColor);
		await userEvent.click(submit);
		await expect(submitted).toHaveBeenCalledWith('eur');

		await userEvent.click(canvas.getByRole('button', { name: 'Reset' }));
		await expect(select).toHaveValue('');
		await expect(color()).toBe(placeholderColor);
	}
};

export const Disabled: Story<SelectProps> = {
	args: { value: 'sek', options, disabled: true, 'aria-label': 'Currency' }
};
