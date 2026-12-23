import { SkeletonLines, type SkeletonLinesProps } from '@tosic/uikit-astro/skeleton';
import type { Meta, Story } from '../story.ts';

const meta: Meta<SkeletonLinesProps> = {
	title: 'Components/SkeletonLines',
	component: SkeletonLines,
	tags: ['autodocs'],
	argTypes: {
		lines: { control: 'number' },
		width: { control: 'text' },
		lastLineWidth: { control: 'text' }
	}
};

export default meta;

export const Passage: Story<SkeletonLinesProps> = { args: { lines: 3, width: '18rem' } };

export const Heading: Story<SkeletonLinesProps> = { args: { width: '12rem' } };
