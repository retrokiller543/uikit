import { expect, userEvent, waitFor, within } from 'storybook/test';

// Play functions check what the unit tests don't: where the regions end up on screen, with the
// theme and the stories' own markup.

type Play = (context: { canvasElement: HTMLElement }) => Promise<void>;

/** The region element with this id, and its box. */
const region = (root: HTMLElement, id: string) =>
	root.querySelector<HTMLElement>(`[data-ui-app-shell-region][data-region="${id}"]`)!;

const box = (root: HTMLElement, id: string) => region(root, id).getBoundingClientRect();

/** The header spans the top, and the sidebar sits beside the main region below it. */
export const playStatic: Play = async ({ canvasElement }) => {
	const header = box(canvasElement, 'header');
	const sidebar = box(canvasElement, 'sidebar');
	const content = box(canvasElement, 'content');

	await expect(sidebar.top).toBeGreaterThanOrEqual(header.bottom);
	await expect(content.left).toBeGreaterThanOrEqual(sidebar.right);
	await expect(header.width).toBeGreaterThan(content.width);
};

/** The mode and the menu's edge follow the media query. */
export const playResponsive: Play = async ({ canvasElement }) => {
	const narrow = matchMedia('(max-width: 40rem)').matches;

	await waitFor(() =>
		expect(region(canvasElement, 'menu')).toHaveAttribute('data-edge', narrow ? 'top' : 'start')
	);
};

/** The trigger hides and shows the sidebar, and the main region takes the room. */
export const playCollapsible: Play = async ({ canvasElement }) => {
	const trigger = within(canvasElement).getByRole('button', { name: 'Sidebar' });
	const width = box(canvasElement, 'content').width;

	await expect(trigger).toHaveAttribute('aria-expanded', 'true');
	await userEvent.click(trigger);
	await waitFor(() => expect(region(canvasElement, 'sidebar')).not.toBeVisible());
	await expect(box(canvasElement, 'content').width).toBeGreaterThan(width);
	await userEvent.click(trigger);
	await waitFor(() => expect(region(canvasElement, 'sidebar')).toBeVisible());
};

/** The stacked region lies over the main region's end and can be hidden. */
export const playStacked: Play = async ({ canvasElement }) => {
	const details = box(canvasElement, 'details');
	const content = box(canvasElement, 'content');
	const button = within(canvasElement).getByRole('button', { name: 'Hide details' });

	await expect(details.left).toBeGreaterThan(content.left);
	await expect(details.right).toBe(content.right);
	await userEvent.click(button);
	await waitFor(() => expect(region(canvasElement, 'details')).not.toBeVisible());
	await userEvent.click(button);
	await waitFor(() => expect(region(canvasElement, 'details')).toBeVisible());
};

/** The compact mode folds the links into a disclosure and hides the account. */
export const playAreas: Play = async ({ canvasElement }) => {
	const canvas = within(canvasElement);

	await expect(canvas.getByText('Signed in as Ada')).toBeVisible();
	await userEvent.click(canvas.getByRole('button', { name: 'Switch to compact' }));
	await waitFor(() => expect(canvas.getByText('Signed in as Ada')).not.toBeVisible());
	await userEvent.click(canvas.getByText('Links'));
	await expect(canvas.getByRole('link', { name: 'Accounts' })).toBeVisible();
	await userEvent.click(canvas.getByRole('button', { name: 'Switch to full' }));
	await waitFor(() => expect(canvas.getByText('Signed in as Ada')).toBeVisible());
};

/** The same element moves from the top edge to the start edge, its content turned with it. */
export const playSideRail: Play = async ({ canvasElement }) => {
	const canvas = within(canvasElement);
	const bar = region(canvasElement, 'bar');

	await expect(bar).toHaveAttribute('data-orientation', 'horizontal');
	await userEvent.click(canvas.getByRole('button', { name: 'Switch to wide' }));
	await waitFor(() => expect(bar).toHaveAttribute('data-orientation', 'vertical'));
	await expect(region(canvasElement, 'bar')).toBe(bar);
	await expect(box(canvasElement, 'content').left).toBeGreaterThanOrEqual(
		bar.getBoundingClientRect().right
	);
	await userEvent.click(canvas.getByRole('button', { name: 'Switch to narrow' }));
	await waitFor(() => expect(bar).toHaveAttribute('data-orientation', 'horizontal'));
};

/**
 * The Trigger opens the drawer, a followed link closes it, and the wide mode docks it. The link's own
 * navigation is stopped after the drawer saw the click, so the preview stays.
 */
export const playDrawer: Play = async ({ canvasElement }) => {
	const canvas = within(canvasElement);
	const menu = () => canvas.getByRole('button', { name: 'Menu' });
	const drawer = () => canvasElement.querySelector<HTMLDialogElement>('[data-ui-app-shell-drawer]');
	const stay = (event: MouseEvent) => event.preventDefault();

	await userEvent.click(menu());
	await waitFor(() => expect(canvas.getByRole('dialog', { name: 'Navigation' })).toBeVisible());
	window.addEventListener('click', stay);
	await userEvent.click(canvas.getByRole('link', { name: 'Accounts' }));
	window.removeEventListener('click', stay);
	await waitFor(() => expect(drawer()?.open).toBe(false));
	await waitFor(() => expect(menu()).toHaveFocus());
	await userEvent.click(canvas.getByRole('button', { name: 'Switch to wide' }));
	await waitFor(() =>
		expect(region(canvasElement, 'nav')).toHaveAttribute('data-presentation', 'inline')
	);
	await expect(canvas.queryByRole('button', { name: 'Menu' })).toBeNull();
	await userEvent.click(canvas.getByRole('button', { name: 'Switch to narrow' }));
};

/**
 * The tools move to the end as the same element, then to the top, where they turn into a bar, and
 * the theme names each by its element id for the view transition.
 */
export const playMoves: Play = async ({ canvasElement }) => {
	const canvas = within(canvasElement);
	const tools = region(canvasElement, 'tools');
	const themed = document.querySelector('style[data-storybook-theme]');

	if (themed) await expect(getComputedStyle(tools).viewTransitionName).toBe(tools.id);

	await userEvent.click(canvas.getByRole('button', { name: 'Move to end' }));
	await waitFor(() => expect(tools).toHaveAttribute('data-edge', 'end'));
	await expect(region(canvasElement, 'tools')).toBe(tools);
	await expect(tools.getBoundingClientRect().left).toBeGreaterThanOrEqual(
		box(canvasElement, 'content').right
	);
	await userEvent.click(canvas.getByRole('button', { name: 'Move to top' }));
	await waitFor(() => expect(tools).toHaveAttribute('data-orientation', 'horizontal'));
	await expect(canvas.getByText('The tools are docked on top.')).toBeVisible();
	await userEvent.click(canvas.getByRole('button', { name: 'Lay over the content' }));
	await waitFor(() => expect(tools).toHaveAttribute('data-overlay'));
	await userEvent.click(canvas.getByRole('button', { name: 'Beside the content' }));
	await userEvent.click(canvas.getByRole('button', { name: 'Move to start' }));
	await waitFor(() => expect(tools).toHaveAttribute('data-edge', 'start'));
};
