import { Tag, type TagProps } from '@tosic/uikit-astro/tag';
import type { Meta, Story } from '../story.ts';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import RemovableExample from './tag/Removable.astro';
import removableSource from './tag/Removable.astro?raw';
import VariantsExample from './tag/Variants.astro';
import variantsSource from './tag/Variants.astro?raw';

const meta: Meta<TagProps> = {
	title: 'Components/Tag',
	component: Tag,
	tags: ['autodocs'],
	argTypes: {
		variant: {
			control: 'select',
			options: ['neutral', 'accent', 'info', 'success', 'warning', 'danger']
		},
		removeLabel: { control: 'text' }
	}
};

export default meta;

export const Passive: Story<TagProps> = { args: { slots: { default: 'Groceries' } } };

export const Variants: Story<TagProps> = {
	render: () => ({ component: VariantsExample }),
	parameters: { docs: { source: { code: variantsSource } } }
};

export const Removable: Story<TagProps> = {
	render: () => ({ component: RemovableExample }),
	parameters: { docs: { source: { code: removableSource } } },
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);

		await waitFor(async () => {
			const button = canvas.queryByRole('button', { name: 'Remove SEK' });

			if (button) await userEvent.click(button);

			expect(canvas.queryByText('SEK')).toBeNull();
		});
		expect(canvas.getByText('Groceries')).toBeTruthy();
	}
};
