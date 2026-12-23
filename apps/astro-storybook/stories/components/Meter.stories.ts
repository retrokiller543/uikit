import { Meter, type MeterProps } from '@tosic/uikit-astro/meter';
import type { Meta, Story } from '../story.ts';
import LabelledExample from './meter/Labelled.astro';
import labelledSource from './meter/Labelled.astro?raw';

const meta: Meta<MeterProps> = {
	title: 'Components/Meter',
	component: Meter,
	tags: ['autodocs'],
	argTypes: {
		value: { control: 'number' },
		min: { control: 'number' },
		max: { control: 'number' },
		low: { control: 'number' },
		high: { control: 'number' },
		optimum: { control: 'number' }
	}
};

export default meta;

export const Budget: Story<MeterProps> = {
	args: {
		'aria-label': 'Monthly budget used',
		value: 72,
		min: 0,
		max: 100,
		high: 85,
		optimum: 45
	}
};

export const Empty: Story<MeterProps> = {
	args: { 'aria-label': 'Storage used', value: 0, max: 100 }
};

export const Labelled: Story<MeterProps> = {
	render: () => ({ component: LabelledExample }),
	parameters: { docs: { source: { code: labelledSource } } }
};
