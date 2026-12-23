import { Button, type ButtonProps } from '@tosic/uikit-astro/button';
import type { Meta, Story } from '../story.ts';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import IconsExample from './button/Icons.astro';
import iconsSource from './button/Icons.astro?raw';
import LoadingExample from './button/Loading.astro';
import loadingSource from './button/Loading.astro?raw';
import VariantsExample from './button/Variants.astro';
import variantsSource from './button/Variants.astro?raw';

const meta: Meta<ButtonProps> = {
	title: 'Components/Button',
	component: Button,
	tags: ['autodocs'],
	argTypes: {
		label: { control: 'text' },
		variant: {
			control: 'select',
			options: ['primary', 'secondary', 'tertiary', 'danger', 'ghost']
		},
		size: { control: 'inline-radio', options: ['small', 'medium', 'large'] },
		shape: { control: 'inline-radio', options: ['default', 'square', 'circle'] },
		iconPlacement: { control: 'inline-radio', options: ['start', 'end'] },
		fullWidth: { control: 'boolean' }
	}
};

export default meta;

export const Primary: Story<ButtonProps> = { args: { label: 'Save changes' } };

export const Link: Story<ButtonProps> = {
	args: { label: 'View transactions', href: '#transactions', variant: 'secondary' }
};

export const Variants: Story<ButtonProps> = {
	render: () => ({ component: VariantsExample }),
	parameters: { docs: { source: { code: variantsSource } } }
};

export const Icons: Story<ButtonProps> = {
	render: () => ({ component: IconsExample }),
	parameters: { docs: { source: { code: iconsSource } } }
};

/** A click before the component's script has attached submits, so the story tries again. */
export const Loading: Story<ButtonProps> = {
	render: () => ({ component: LoadingExample }),
	parameters: { docs: { source: { code: loadingSource } } },
	play: async ({ canvasElement }) => {
		const button = within(canvasElement).getByRole('button', { name: 'Saving' });
		let submissions = 0;

		button.closest('form')!.addEventListener('submit', (event) => {
			event.preventDefault();
			submissions++;
		});
		await waitFor(async () => {
			submissions = 0;
			await userEvent.click(button, { pointerEventsCheck: 0 });
			expect(submissions).toBe(0);
		});
		expect(document.activeElement).toBe(button);
	}
};
