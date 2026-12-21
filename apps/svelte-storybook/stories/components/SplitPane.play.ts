import { tick } from 'svelte';
import { expect, fireEvent, userEvent, waitFor, within } from 'storybook/test';

// Play functions check what the unit tests don't: the theme's cursors, the keyboard through the
// real markup and the ARIA values the separators tell.

type Play = (context: { canvasElement: HTMLElement; globals: { theme?: string } }) => Promise<void>;

/** Cursors come from a theme's stylesheet, so they are only checked with a theme (not `none`). */
const themed = ({ globals }: { globals: { theme?: string } }) => globals.theme !== 'none';

/** The separators of the story, in document order. */
const separators = (root: HTMLElement) => within(root).getAllByRole('separator') as HTMLElement[];

const now = (separator: HTMLElement) => Number(separator.getAttribute('aria-valuenow'));

/** An arrow key moves the focused separator by the step, and the event log tells it. */
export const playKeyboard: Play = async ({ canvasElement }) => {
	const [separator] = separators(canvasElement);

	await expect(separator).toHaveAccessibleName('Resize Files');
	await expect(now(separator)).toBe(30);
	separator.focus();
	await userEvent.keyboard('{ArrowRight}');
	await waitFor(() => expect(now(separator)).toBe(35));
	await userEvent.keyboard('{Home}');
	await waitFor(() => expect(now(separator)).toBe(15));
	await expect(within(canvasElement).getAllByText(/keyboard/)[0]).toBeVisible();
};

/** A vertical SplitPane has horizontal separators and the row cursor. */
export const playVertical: Play = async (context) => {
	const { canvasElement } = context;
	const [separator] = separators(canvasElement);

	await expect(separator).toHaveAttribute('aria-orientation', 'horizontal');
	if (themed(context)) await expect(getComputedStyle(separator).cursor).toBe('row-resize');
};

/** A pixel limit shows in what the separators can reach once the panes are measured. */
export const playPixels: Play = async ({ canvasElement }) => {
	const [first] = separators(canvasElement);

	await waitFor(() => expect(Number(first.getAttribute('aria-valuemin'))).toBeGreaterThan(20));
	first.focus();
	await userEvent.keyboard('{Home}');
	await waitFor(() => expect(now(first)).toBe(Number(first.getAttribute('aria-valuemin'))));
};

/** Enter collapses the sidebar and opens the inspector, and the app's button opens both. */
export const playCollapsible: Play = async ({ canvasElement }) => {
	const canvas = within(canvasElement);
	const [first, last] = separators(canvasElement);
	const pane = (label: string) => canvas.getByText(label).closest('[data-ui-split-pane-pane]');

	await expect(pane('Inspector')).toHaveAttribute('data-collapsed');
	first.focus();
	await userEvent.keyboard('{Enter}');
	await waitFor(() => expect(pane('Sidebar')?.getBoundingClientRect().width).toBe(0));
	last.focus();
	await userEvent.keyboard('{Enter}');
	await waitFor(() => expect(pane('Inspector')).not.toHaveAttribute('data-collapsed'));
	await userEvent.click(canvas.getByRole('button', { name: 'Open all' }));
	await waitFor(() => expect(pane('Sidebar')).not.toHaveAttribute('data-collapsed'));
};

/** Each level of a nested SplitPane has the cursor of its own orientation. */
export const playNested: Play = async (context) => {
	const { canvasElement } = context;
	const [outer, inner] = separators(canvasElement);

	await expect(outer).toHaveAttribute('aria-orientation', 'vertical');
	await expect(inner).toHaveAttribute('aria-orientation', 'horizontal');

	if (themed(context)) {
		await expect(getComputedStyle(outer).cursor).toBe('col-resize');
		await expect(getComputedStyle(inner).cursor).toBe('row-resize');
	}
};

/** A disabled SplitPane leaves the tab order, shows no resize cursor and ignores keys. */
export const playDisabled: Play = async (context) => {
	const { canvasElement } = context;
	const [separator] = separators(canvasElement);
	const before = now(separator);

	await expect(separator).not.toHaveAttribute('tabindex');
	await expect(separator).toHaveAttribute('aria-disabled', 'true');

	if (themed(context)) await expect(getComputedStyle(separator).cursor).not.toMatch(/resize/);

	separator.focus();
	await expect(separator).not.toHaveFocus();
	await fireEvent.keyDown(separator, { key: 'ArrowRight' });
	await tick();
	await expect(now(separator)).toBe(before);
};
