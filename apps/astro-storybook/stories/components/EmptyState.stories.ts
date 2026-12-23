import { EmptyState, type EmptyStateProps } from '@tosic/uikit-astro/empty-state';
import type { Meta, Story } from '../story.ts';
import FullExample from './empty-state/Full.astro';
import fullSource from './empty-state/Full.astro?raw';

const meta: Meta<EmptyStateProps> = {
	title: 'Components/EmptyState',
	component: EmptyState,
	tags: ['autodocs'],
	argTypes: {
		headingLevel: { control: 'inline-radio', options: [2, 3, 4, 5, 6] }
	}
};

export default meta;

export const TitleOnly: Story<EmptyStateProps> = {
	args: { title: 'No transactions yet' }
};

export const Full: Story<EmptyStateProps> = {
	render: () => ({ component: FullExample }),
	parameters: { docs: { source: { code: fullSource } } }
};
