import { Banner, type BannerProps } from '@tosic/uikit-astro/banner';
import type { Meta, Story } from '../story.ts';
import AnnouncedWithActionsExample from './banner/AnnouncedWithActions.astro';
import announcedWithActionsSource from './banner/AnnouncedWithActions.astro?raw';

const meta: Meta<BannerProps> = {
	title: 'Components/Banner',
	component: Banner,
	tags: ['autodocs'],
	argTypes: {
		variant: { control: 'select', options: ['neutral', 'info', 'success', 'warning', 'danger'] },
		announcement: { control: 'inline-radio', options: ['none', 'polite', 'assertive'] },
		headingLevel: { control: 'inline-radio', options: [2, 3, 4, 5, 6] }
	}
};

export default meta;

export const Titled: Story<BannerProps> = {
	args: {
		id: 'maintenance',
		variant: 'info',
		title: 'Scheduled maintenance',
		slots: { default: '<p>Imports are paused on Sunday between 02:00 and 03:00.</p>' }
	}
};

export const AnnouncedWithActions: Story<BannerProps> = {
	render: () => ({ component: AnnouncedWithActionsExample }),
	parameters: { docs: { source: { code: announcedWithActionsSource } } }
};

export const Assertive: Story<BannerProps> = {
	args: {
		id: 'payment-failed',
		variant: 'danger',
		announcement: 'assertive',
		slots: {
			title: 'Payment <em>failed</em>',
			default: '<p>The card was declined. Update the payment method to keep the plan active.</p>'
		}
	}
};
