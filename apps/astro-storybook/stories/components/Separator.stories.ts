import { Separator, type SeparatorProps } from '@tosic/uikit-astro/separator';
import type { Meta, Story } from '../story.ts';
import HorizontalExample from './separator/Horizontal.astro';
import horizontalSource from './separator/Horizontal.astro?raw';
import VerticalExample from './separator/Vertical.astro';
import verticalSource from './separator/Vertical.astro?raw';

const meta: Meta<SeparatorProps> = {
	title: 'Components/Separator',
	component: Separator,
	tags: ['autodocs'],
	argTypes: {
		orientation: { control: 'inline-radio', options: ['horizontal', 'vertical'] }
	}
};

export default meta;

export const Horizontal: Story<SeparatorProps> = {
	render: () => ({ component: HorizontalExample }),
	parameters: { docs: { source: { code: horizontalSource } } }
};

export const Vertical: Story<SeparatorProps> = {
	render: () => ({ component: VerticalExample }),
	parameters: { docs: { source: { code: verticalSource } } }
};
