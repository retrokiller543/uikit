import { Callout, type CalloutProps } from '@tosic/uikit-astro/callout';
import type { Meta, Story } from '../story.ts';
import AnnouncedWithIconExample from './callout/AnnouncedWithIcon.astro';
import announcedWithIconSource from './callout/AnnouncedWithIcon.astro?raw';
import VariantsExample from './callout/Variants.astro';
import variantsSource from './callout/Variants.astro?raw';

const meta: Meta<CalloutProps> = {
	title: 'Components/Callout',
	component: Callout,
	tags: ['autodocs'],
	argTypes: {
		variant: { control: 'select', options: ['neutral', 'info', 'success', 'warning', 'danger'] },
		announcement: { control: 'inline-radio', options: ['none', 'polite', 'assertive'] }
	}
};

export default meta;

export const Passive: Story<CalloutProps> = {
	args: { variant: 'info', slots: { default: 'The opening balance was updated.' } }
};

export const Variants: Story<CalloutProps> = {
	render: () => ({ component: VariantsExample }),
	parameters: { docs: { source: { code: variantsSource } } }
};

export const AnnouncedWithIcon: Story<CalloutProps> = {
	render: () => ({ component: AnnouncedWithIconExample }),
	parameters: { docs: { source: { code: announcedWithIconSource } } }
};
