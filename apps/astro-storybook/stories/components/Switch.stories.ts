import { Switch, type SwitchProps } from '@tosic/uikit-astro/switch';
import type { Meta, Story } from '../story.ts';
import SizesExample from './switch/Sizes.astro';
import sizesSource from './switch/Sizes.astro?raw';

const meta: Meta<SwitchProps> = {
	title: 'Components/Switch',
	component: Switch,
	tags: ['autodocs'],
	argTypes: {
		label: { control: 'text' },
		description: { control: 'text' },
		checked: { control: 'boolean' },
		disabled: { control: 'boolean' },
		size: { control: 'inline-radio', options: ['small', 'medium', 'large'] }
	}
};

export default meta;

export const Described: Story<SwitchProps> = {
	args: {
		name: 'notifications',
		value: 'enabled',
		checked: true,
		label: 'Email notifications',
		description: 'Included in your account preferences.'
	}
};

export const Sizes: Story<SwitchProps> = {
	render: () => ({ component: SizesExample }),
	parameters: { docs: { source: { code: sizesSource } } }
};
