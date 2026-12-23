import { Field, type FieldProps } from '@tosic/uikit-astro/field';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import type { Meta, Story } from '../story.ts';
import FormExample from './form/Form.astro';
import formSource from './form/Form.astro?raw';

/** The form controls of the kit together in one native form. */
const meta: Meta<FieldProps> = {
	title: 'Components/Form',
	component: Field
};

export default meta;

/** What the server renders, and so what a reset restores. */
const rendered = [
	['name', 'Everyday account'],
	['notes', 'Opened in March.'],
	['currency', 'sek'],
	['notifications', 'enabled'],
	['type', 'checking'],
	['channels', 'email']
];

const changed = [
	['name', 'Holiday savings'],
	['notes', 'For the summer.'],
	['currency', 'eur'],
	['terms', 'accepted'],
	['type', 'savings'],
	['channels', 'push']
];

/** Changes every control of the form. */
async function fillIn(canvas: ReturnType<typeof within>): Promise<void> {
	const type = async (name: string, text: string) => {
		const box = canvas.getByRole('textbox', { name });

		await userEvent.clear(box);
		await userEvent.type(box, text);
	};

	await type('Account name', 'Holiday savings');
	await type('Notes', 'For the summer.');
	await userEvent.selectOptions(canvas.getByRole('combobox', { name: 'Currency' }), 'eur');
	await userEvent.click(canvas.getByRole('checkbox', { name: 'Accept the terms' }));
	await userEvent.click(canvas.getByRole('switch', { name: 'Email notifications' }));
	await userEvent.click(canvas.getByRole('radio', { name: 'Savings' }));
	await userEvent.click(canvas.getByRole('checkbox', { name: 'Email' }));
	await userEvent.click(canvas.getByRole('checkbox', { name: 'Push' }));
}

// The CheckboxGroup's script sets `required`, and may still be loading when the play starts.
export const EveryControl: Story<FieldProps> = {
	render: () => ({ component: FormExample }),
	parameters: { docs: { source: { code: formSource } } },
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const form = canvasElement.querySelector('form')!;
		const save = canvas.getByRole('button', { name: 'Save account' });
		const entries = () => [...new FormData(form)];
		const submissions: ReturnType<typeof entries>[] = [];

		form.addEventListener('submit', (event) => {
			event.preventDefault();
			submissions.push(entries());
		});
		expect(entries()).toEqual(rendered);

		await fillIn(canvas);
		await userEvent.click(save);
		expect(submissions).toEqual([changed]);

		await userEvent.click(canvas.getByRole('button', { name: 'Reset' }));
		expect(entries()).toEqual(rendered);

		const channels = within(canvas.getByRole('group', { name: /Notify me by/ }));
		const boxes = channels.getAllByRole<HTMLInputElement>('checkbox');

		await userEvent.click(channels.getByRole('checkbox', { name: 'Email' }));
		await waitFor(() => expect(boxes.map((box) => box.required)).toEqual([true, true]));
		await userEvent.click(save);
		expect(form.checkValidity()).toBe(false);
		expect(submissions).toEqual([changed]);
	}
};
