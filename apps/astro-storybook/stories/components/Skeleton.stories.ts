import { Skeleton, type SkeletonProps } from '@tosic/uikit-astro/skeleton';
import type { Meta, Story } from '../story.ts';
import ShapesExample from './skeleton/Shapes.astro';
import shapesSource from './skeleton/Shapes.astro?raw';

const meta: Meta<SkeletonProps> = {
	title: 'Components/Skeleton',
	component: Skeleton,
	tags: ['autodocs'],
	argTypes: {
		shape: { control: 'inline-radio', options: ['rectangle', 'rounded', 'circle'] },
		width: { control: 'text' },
		height: { control: 'text' },
		minWidth: { control: 'text' }
	}
};

export default meta;

export const Block: Story<SkeletonProps> = { args: { width: '16rem', height: '4rem' } };

export const Shapes: Story<SkeletonProps> = {
	render: () => ({ component: ShapesExample }),
	parameters: { docs: { source: { code: shapesSource } } }
};
