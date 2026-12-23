import { Steps, type StepsProps } from '@tosic/uikit-astro/steps';
import { exampleSource } from '../source.ts';
import type { Meta, Story } from '../story.ts';
import TemplatesExample from './steps/Templates.astro';
import templatesSource from './steps/Templates.astro?raw';
import summarySource from './steps/Summary.astro?raw';

const meta: Meta<StepsProps> = {
	title: 'Components/Steps',
	component: Steps,
	tags: ['autodocs'],
	argTypes: {
		orientation: { control: 'inline-radio', options: ['horizontal', 'vertical'] }
	}
};

export default meta;

export const Progress: Story<StepsProps> = {
	args: {
		'aria-label': 'Order progress',
		steps: [
			{ id: 'placed', label: 'Placed', status: 'complete', href: '#placed' },
			{ id: 'packed', label: 'Packed', description: 'In the warehouse', status: 'current' },
			{ id: 'shipped', label: 'Shipped', status: 'upcoming' }
		]
	}
};

export const AllStatuses: Story<StepsProps> = {
	args: {
		'aria-label': 'Application',
		orientation: 'vertical',
		steps: [
			{ id: 'details', label: 'Details', status: 'complete' },
			{ id: 'identity', label: 'Identity', status: 'current' },
			{ id: 'income', label: 'Income', status: 'invalid' },
			{ id: 'credit', label: 'Credit check', status: 'blocked' },
			{ id: 'referral', label: 'Referral', status: 'optional' },
			{ id: 'decision', label: 'Decision', status: 'upcoming' }
		]
	}
};

export const Templates: Story<StepsProps> = {
	render: () => ({ component: TemplatesExample }),
	parameters: {
		docs: {
			source: {
				code: exampleSource({
					'Templates.astro': templatesSource,
					'Summary.astro': summarySource
				})
			}
		}
	}
};
