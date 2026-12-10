import { expect, test } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { page, userEvent } from 'vitest/browser';
import TabsTestHost from './TabsTestHost.svelte';

type Screen = Awaited<ReturnType<typeof render>>;

const tab = (screen: Screen, name: string) => screen.getByRole('tab', { name });
const focus = (screen: Screen, name: string) =>
	(tab(screen, name).element() as HTMLElement).focus();
const names = (screen: Screen) =>
	screen
		.getByRole('tab')
		.elements()
		.map((element) => element.textContent?.trim());
const altShift = (key: string) => `{Alt>}{Shift>}{${key}}{/Shift}{/Alt}`;
const frame = () => new Promise((resolve) => requestAnimationFrame(resolve));

/** The indicator's box, as the theme-less structural CSS lays it out, next to the selected tab's. */
function boxes(screen: Screen) {
	const indicator = screen
		.getByTestId('list')
		.element()
		.querySelector<HTMLElement>('[data-ui-tabs-indicator]')!;
	const selected = screen.getByRole('tab', { selected: true }).element();
	const a = indicator.getBoundingClientRect();
	const b = selected.getBoundingClientRect();

	return { indicator: [a.left, a.top, a.width, a.height], tab: [b.left, b.top, b.width, b.height] };
}

/** Waits until the indicator sits exactly over the selected tab. */
async function expectUnder(screen: Screen) {
	await expect
		.poll(() => {
			const { indicator, tab: selected } = boxes(screen);

			return (
				indicator.map((n) => Math.round(n)).join() === selected.map((n) => Math.round(n)).join()
			);
		})
		.toBe(true);
}

function pointer(type: string, target: Element, at: { x: number; y: number }): void {
	target.dispatchEvent(
		new PointerEvent(type, {
			pointerId: 7,
			button: 0,
			clientX: at.x,
			clientY: at.y,
			pointerType: 'mouse',
			bubbles: true
		})
	);
}

const centre = (element: Element) => {
	const box = element.getBoundingClientRect();

	return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
};

/** Presses `source`, moves to the far side of `target` and releases there, unless `release` is false. */
async function drag(source: Element, target: Element, release = true) {
	const box = target.getBoundingClientRect();
	const earlier = box.left < source.getBoundingClientRect().left;
	const end = { x: earlier ? box.left + 2 : box.right - 2, y: centre(target).y };

	pointer('pointerdown', source, centre(source));
	pointer('pointermove', source, end);
	if (release) pointer('pointerup', source, end);
	await Promise.resolve();
}

const grip = (screen: Screen, name: string) =>
	tab(screen, name).element().querySelector<HTMLElement>('[data-ui-tabs-reorder]')!;

test('stays under the tab after a handle drag of the selected tab', async () => {
	const screen = await render(TabsTestHost, { reorderable: { pointer: 'handle' } });

	await drag(grip(screen, 'Overview'), tab(screen, 'Settings').element());
	await expect.poll(() => names(screen)).toEqual(['Disabled', 'Activity', 'Settings', 'Overview']);
	await expectUnder(screen);
});

test('stays under the tab after a whole-tab drag of the selected tab', async () => {
	const screen = await render(TabsTestHost, { reorderable: { pointer: 'tab' } });

	await drag(tab(screen, 'Overview').element(), tab(screen, 'Settings').element());
	await expect.poll(() => names(screen)).toEqual(['Disabled', 'Activity', 'Settings', 'Overview']);
	await expectUnder(screen);
});

test('stays under the tab after a drag of another tab shifts it', async () => {
	const screen = await render(TabsTestHost, {
		reorderable: { pointer: 'tab' },
		initialValue: 'activity'
	});

	await drag(tab(screen, 'Settings').element(), tab(screen, 'Overview').element());
	await expect.poll(() => names(screen)[0]).toBe('Settings');
	await expectUnder(screen);
});

test('hides while a tab is dragged and is back in place after a cancelled drag', async () => {
	const screen = await render(TabsTestHost, {
		reorderable: { pointer: 'tab' },
		initialValue: 'activity'
	});
	const source = tab(screen, 'Settings').element();

	await drag(source, tab(screen, 'Overview').element(), false);
	pointer('pointercancel', source, centre(source));
	await Promise.resolve();
	await expect.poll(() => names(screen)).toEqual(['Overview', 'Disabled', 'Activity', 'Settings']);
	await expectUnder(screen);
});

test('stays under the tab after an Alt+Shift+Arrow move of the selected tab', async () => {
	const screen = await render(TabsTestHost, { reorderable: true });

	focus(screen, 'Overview');
	await userEvent.keyboard(altShift('ArrowRight'));
	await expect.poll(() => names(screen)).toEqual(['Disabled', 'Overview', 'Activity', 'Settings']);
	await expectUnder(screen);
});

test('stays under the tab after a keyboard move of another tab shifts it', async () => {
	const screen = await render(TabsTestHost, { reorderable: true, initialValue: 'activity' });

	focus(screen, 'Settings');
	await userEvent.keyboard(altShift('ArrowLeft'));
	await expect.poll(() => names(screen)).toEqual(['Overview', 'Disabled', 'Settings', 'Activity']);
	await expectUnder(screen);
});

test('stays under the tab after a reorder-menu move', async () => {
	const screen = await render(TabsTestHost, { reorderable: { pointer: 'handle' } });

	focus(screen, 'Overview');
	await userEvent.keyboard('{Shift>}{F10}{/Shift}');
	await userEvent.click(screen.getByRole('button', { name: 'Move later' }));
	await expect.poll(() => names(screen)).toEqual(['Disabled', 'Overview', 'Activity', 'Settings']);
	await expectUnder(screen);
});

test('stays under the tab while an async onreorder is pending and after it applies', async () => {
	const screen = await render(TabsTestHost, { reorderable: { pointer: 'tab' }, reorderDelay: 150 });

	await drag(tab(screen, 'Overview').element(), tab(screen, 'Settings').element());
	await frame();
	expect(names(screen)).toEqual(['Overview', 'Disabled', 'Activity', 'Settings']);
	await expectUnder(screen);
	await expect.poll(() => names(screen)).toEqual(['Disabled', 'Activity', 'Settings', 'Overview']);
	await expectUnder(screen);
});

test('stays under the tab after a close shifts it', async () => {
	const screen = await render(TabsTestHost, { closable: true, initialValue: 'settings' });

	focus(screen, 'Overview');
	await userEvent.keyboard('{Delete}');
	await expect.poll(() => names(screen)).toEqual(['Disabled', 'Activity', 'Settings']);
	await expectUnder(screen);
});

test('follows the selected tab when the window is resized', async () => {
	await page.viewport(900, 600);

	const screen = await render(TabsTestHost, { tabSizing: 'equal', initialValue: 'settings' });

	await expectUnder(screen);
	await page.viewport(500, 600);
	await expectUnder(screen);
	await page.viewport(900, 600);
	await expectUnder(screen);
});

test('a resize during a drag does not leave it at the dragged tab’s offset', async () => {
	const screen = await render(TabsTestHost, { reorderable: { pointer: 'tab' } });
	const list = screen.getByTestId('list').element() as HTMLElement;
	const source = tab(screen, 'Overview').element();

	await drag(source, tab(screen, 'Settings').element(), false);
	expect(list).toHaveAttribute('data-ui-sortable-active');
	list.style.paddingInlineStart = '40px';
	await frame();
	await frame();
	pointer('pointercancel', source, centre(source));
	await expect.poll(() => list.hasAttribute('data-ui-sortable-active')).toBe(false);
	await expectUnder(screen);
});

test('a scroll during a drag does not leave it at the dragged tab’s offset', async () => {
	const screen = await render(TabsTestHost, { reorderable: { pointer: 'tab' } });
	const list = screen.getByTestId('list').element() as HTMLElement;
	const source = tab(screen, 'Overview').element();

	list.style.width = '150px';
	await frame();
	await drag(source, tab(screen, 'Activity').element(), false);
	list.scrollLeft = 30;
	expect(list.scrollLeft).toBe(30);
	await frame();
	await frame();
	pointer('pointercancel', source, centre(source));
	await expect.poll(() => list.hasAttribute('data-ui-sortable-active')).toBe(false);
	await expectUnder(screen);
});
