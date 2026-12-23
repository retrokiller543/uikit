import { Spinner, type SpinnerProps } from '@tosic/uikit-astro/spinner';
import type { Meta, Story } from '../story.ts';

const meta: Meta<SpinnerProps> = {
	title: 'Components/Spinner',
	component: Spinner,
	tags: ['autodocs'],
	argTypes: { label: { control: 'text' } }
};

export default meta;

export const Decorative: Story<SpinnerProps> = { args: {} };

export const Labelled: Story<SpinnerProps> = { args: { label: 'Saving transaction' } };
