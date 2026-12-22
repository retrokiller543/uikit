import { Badge, type BadgeProps } from '@tosic/uikit-astro/badge';
import type { Meta, Story } from '../story.ts';
import VariantsExample from './badge/Variants.astro';
import variantsSource from './badge/Variants.astro?raw';

const meta: Meta<BadgeProps> = {
	title: 'Components/Badge',
	component: Badge,
	tags: ['autodocs'],
	argTypes: {
		variant: {
			control: 'select',
			options: ['neutral', 'accent', 'info', 'success', 'warning', 'danger']
		}
	}
};

export default meta;

export const Neutral: Story<BadgeProps> = {
	args: { slots: { default: 'Draft' } }
};

export const Variants: Story<BadgeProps> = {
	render: () => ({ component: VariantsExample }),
	parameters: { docs: { source: { code: variantsSource } } }
};
