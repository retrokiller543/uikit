import { Card, type CardProps } from '@tosic/uikit-astro/card';
import type { Meta, Story } from '../story.ts';
import ComposedExample from './card/Composed.astro';
import composedSource from './card/Composed.astro?raw';
import LinkedExample from './card/Linked.astro';
import linkedSource from './card/Linked.astro?raw';

const meta: Meta<CardProps> = {
	title: 'Components/Card',
	component: Card,
	tags: ['autodocs'],
	argTypes: {
		variant: { control: 'inline-radio', options: ['outlined', 'elevated'] },
		size: { control: 'inline-radio', options: ['small', 'medium', 'large'] }
	}
};

export default meta;

export const DataDriven: Story<CardProps> = {
	args: {
		slots: {
			header: '<h2>Everyday account</h2>',
			body: 'Available balance: $12,480.32',
			footer: '<a href="#transactions">View transactions</a>'
		}
	}
};

export const Composed: Story<CardProps> = {
	render: () => ({ component: ComposedExample }),
	parameters: { docs: { source: { code: composedSource } } }
};

export const Linked: Story<CardProps> = {
	render: () => ({ component: LinkedExample }),
	parameters: { docs: { source: { code: linkedSource } } }
};
