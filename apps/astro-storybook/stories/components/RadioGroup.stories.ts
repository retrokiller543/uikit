import { RadioGroup, type RadioGroupProps } from '@tosic/uikit-astro/radio-group';
import { exampleSource } from '../source.ts';
import type { Meta, Story } from '../story.ts';
import currencySource from './radio-group/Currency.astro?raw';
import TemplatesExample from './radio-group/Templates.astro';
import templatesSource from './radio-group/Templates.astro?raw';

const meta: Meta<RadioGroupProps> = {
	title: 'Components/RadioGroup',
	component: RadioGroup,
	tags: ['autodocs'],
	argTypes: {
		legend: { control: 'text' },
		required: { control: 'boolean' },
		disabled: { control: 'boolean' }
	}
};

export default meta;

export const Currencies: Story<RadioGroupProps> = {
	args: {
		id: 'currencies',
		legend: 'Currency',
		name: 'currency',
		value: 'usd',
		options: [
			{ value: 'usd', label: 'US dollar', description: 'Settles today' },
			{ value: 'gbp', label: 'Pound' },
			{ value: 'eur', label: 'Euro', disabled: true }
		]
	}
};

export const Templates: Story<RadioGroupProps> = {
	render: () => ({ component: TemplatesExample }),
	parameters: {
		docs: {
			source: {
				code: exampleSource({
					'Templates.astro': templatesSource,
					'Currency.astro': currencySource
				})
			}
		}
	}
};
