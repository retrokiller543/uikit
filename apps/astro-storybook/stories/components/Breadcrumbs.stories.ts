import { Breadcrumbs, type BreadcrumbsProps } from '@tosic/uikit-astro/breadcrumbs';
import { exampleSource } from '../source.ts';
import type { Meta, Story } from '../story.ts';
import TemplatesExample from './breadcrumbs/Templates.astro';
import templatesSource from './breadcrumbs/Templates.astro?raw';
import stepSource from './breadcrumbs/Step.astro?raw';
import gapSource from './breadcrumbs/Gap.astro?raw';

const meta: Meta<BreadcrumbsProps> = {
	title: 'Components/Breadcrumbs',
	component: Breadcrumbs,
	tags: ['autodocs']
};

export default meta;

export const Trail: Story<BreadcrumbsProps> = {
	args: {
		'aria-label': 'Breadcrumb',
		items: [
			{ id: 'home', label: 'Home', href: '#home' },
			{ id: 'accounts', label: 'Accounts', href: '#accounts' },
			{ id: 'checking', label: 'Checking account' }
		]
	}
};

export const Templates: Story<BreadcrumbsProps> = {
	render: () => ({ component: TemplatesExample }),
	parameters: {
		docs: {
			source: {
				code: exampleSource({
					'Templates.astro': templatesSource,
					'Step.astro': stepSource,
					'Gap.astro': gapSource
				})
			}
		}
	}
};
