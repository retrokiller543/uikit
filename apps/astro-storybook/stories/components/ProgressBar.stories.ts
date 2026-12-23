import { ProgressBar, type ProgressBarProps } from '@tosic/uikit-astro/progress-bar';
import type { Meta, Story } from '../story.ts';
import LabelledExample from './progress-bar/Labelled.astro';
import labelledSource from './progress-bar/Labelled.astro?raw';

const meta: Meta<ProgressBarProps> = {
	title: 'Components/ProgressBar',
	component: ProgressBar,
	tags: ['autodocs'],
	argTypes: { value: { control: 'number' }, max: { control: 'number' } }
};

export default meta;

export const Determinate: Story<ProgressBarProps> = {
	args: { 'aria-label': 'Uploading statements', value: 6, max: 10 }
};

export const NothingDone: Story<ProgressBarProps> = {
	args: { 'aria-label': 'Uploading statements', value: 0, max: 10 }
};

export const Indeterminate: Story<ProgressBarProps> = {
	args: { 'aria-label': 'Synchronising accounts' }
};

export const Labelled: Story<ProgressBarProps> = {
	render: () => ({ component: LabelledExample }),
	parameters: { docs: { source: { code: labelledSource } } }
};
