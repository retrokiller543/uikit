import { PageHeader, type PageHeaderProps } from '@tosic/uikit-astro/page-header';
import type { Meta, Story } from '../story.ts';
import CompleteExample from './page-header/Complete.astro';
import completeSource from './page-header/Complete.astro?raw';
import LongTitleExample from './page-header/LongTitle.astro';
import longTitleSource from './page-header/LongTitle.astro?raw';

const meta: Meta<PageHeaderProps> = {
	title: 'Components/PageHeader',
	component: PageHeader,
	tags: ['autodocs']
};

export default meta;

export const TitleOnly: Story<PageHeaderProps> = {
	args: { slots: { title: '<h1>Accounts</h1>' } }
};

export const Complete: Story<PageHeaderProps> = {
	render: () => ({ component: CompleteExample }),
	parameters: { docs: { source: { code: completeSource } } }
};

export const LongTitle: Story<PageHeaderProps> = {
	render: () => ({ component: LongTitleExample }),
	parameters: { docs: { source: { code: longTitleSource } } }
};
