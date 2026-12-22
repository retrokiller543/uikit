// A region in the drawer presentation: a modal dialog on its edge.
import { onTestFinished, expect, test, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-svelte';
import AppShellDrawerTestHost from './AppShellDrawerTestHost.svelte';
import { AppShellError } from './errors.js';
import { expectContract } from '../../test/contract.js';
import { mouseClick } from '../../test/real-pointer.js';

type HostProps = Parameters<typeof render<typeof AppShellDrawerTestHost>>[1];

const trigger = () => page.getByTestId('trigger');
const drawer = () => page.getByRole('dialog', { name: 'Navigation' });
const drawerElement = () =>
	document.querySelector<HTMLDialogElement>('[data-ui-app-shell-drawer]')!;
const link = (name: string) => page.getByRole('link', { name });

/** Renders the host and opens the drawer with its Trigger; returns `onopenchange`. */
async function openDrawer(props: HostProps = {}) {
	const onopenchange = vi.fn();

	await render(AppShellDrawerTestHost, { onopenchange, ...props });
	await trigger().click();
	await expect.element(drawer()).toBeVisible();

	return onopenchange;
}

/**
 * Stops the browser's own handling of clicks that reach the window after the drawer's listener, so
 * a followed link neither leaves the test page nor opens a tab. The drawer must be open already.
 */
function keepPage(): void {
	const prevent = (event: MouseEvent) => event.preventDefault();

	window.addEventListener('click', prevent);
	onTestFinished(() => window.removeEventListener('click', prevent));
}

/** Replaces the Navigation API with an event target the test dispatches on, until the test ends. */
function stubNavigation(): EventTarget {
	const navigation = new EventTarget();

	vi.stubGlobal('navigation', navigation);
	onTestFinished(() => {
		vi.unstubAllGlobals();
	});

	return navigation;
}

/** The sources `onopenchange` was told, with the state each set. */
const changes = (onopenchange: ReturnType<typeof vi.fn>) =>
	onopenchange.mock.calls.map(([{ open, source }]) => `${open ? 'open' : 'closed'} by ${source}`);

test('the Trigger opens a named drawer that keeps to its contract and takes no room', async () => {
	await render(AppShellDrawerTestHost);

	expect(trigger()).toHaveAttribute('aria-haspopup', 'dialog');
	expect(trigger()).toHaveAttribute('aria-expanded', 'false');
	expect(trigger()).toHaveAttribute('aria-controls', drawerElement().id);
	expect(drawer().query()).toBeNull();

	await trigger().click();

	const element = drawerElement();
	const region = element.querySelector('[data-ui-app-shell-region]')!;

	await expect.element(drawer()).toBeVisible();
	expect(trigger()).toHaveAttribute('aria-expanded', 'true');
	expectContract(element, 'app-shell', { part: 'drawer' });
	expect(element).toHaveAttribute('data-edge', 'start');
	expect(region).toHaveAttribute('data-presentation', 'drawer');
	expect(region.querySelector('p')).toHaveTextContent('Navigation as drawer');
	expect(document.querySelector('[data-main]')!.getBoundingClientRect().width).toBe(400);
});

test('the drawer lies on its edge and takes the dock size across it', async () => {
	await openDrawer({ dock: { edge: 'end', size: '200px' } });

	const end = drawerElement().getBoundingClientRect();

	expect([end.right, end.top, end.width, end.height]).toEqual([innerWidth, 0, 200, innerHeight]);
});

test('a drawer on the bottom edge spans the width and takes the dock size as its height', async () => {
	await openDrawer({ dock: { edge: 'bottom', size: '120px' } });

	const bottom = drawerElement().getBoundingClientRect();

	expect([bottom.left, bottom.bottom, bottom.width, bottom.height]).toEqual([
		0,
		innerHeight,
		innerWidth,
		120
	]);
});

test('the controller opens the drawer, and Escape closes it and returns focus', async () => {
	const onopenchange = vi.fn();

	await render(AppShellDrawerTestHost, { onopenchange });
	await trigger().click();
	await userEvent.keyboard('{Escape}');

	await expect.element(drawer()).not.toBeInTheDocument();
	await expect.element(trigger()).toHaveFocus();
	expect(trigger()).toHaveAttribute('aria-expanded', 'false');

	await page.getByRole('button', { name: 'Open navigation' }).click();

	await expect.element(drawer()).toBeVisible();

	await userEvent.keyboard('{Escape}');

	await expect.element(page.getByRole('button', { name: 'Open navigation' })).toHaveFocus();
	expect(changes(onopenchange)).toEqual([
		'open by trigger',
		'closed by escape',
		'open by controller',
		'closed by escape'
	]);
});

test('focus returns to the Trigger when its click did not focus it, as in Safari', async () => {
	await render(AppShellDrawerTestHost);

	// Unlike a real click in this browser, `click()` leaves the focus on the body.
	(trigger().element() as HTMLElement).click();

	await expect.element(drawer()).toBeVisible();

	await userEvent.keyboard('{Escape}');

	await expect.element(drawer()).not.toBeInTheDocument();
	await expect.element(trigger()).toHaveFocus();
});

test('a real click outside the drawer closes it', async () => {
	const onopenchange = await openDrawer();

	await mouseClick({ x: innerWidth - 5, y: 5 });

	await expect.element(drawer()).not.toBeInTheDocument();
	expect(changes(onopenchange)).toEqual(['open by trigger', 'closed by outside']);
});

test('following a link inside the drawer closes it', async () => {
	const onopenchange = await openDrawer();

	keepPage();
	await link('Plain').click();

	await expect.element(drawer()).not.toBeInTheDocument();
	expect(changes(onopenchange)).toEqual(['open by trigger', 'closed by navigation']);
});

test.each<[string, () => Promise<void>]>([
	['opens a new tab', () => link('New tab').click()],
	['is clicked with a modifier', () => link('Plain').click({ modifiers: ['ControlOrMeta'] })],
	['downloads', () => link('Download').click()],
	['is prevented', () => link('Prevented').click()]
])('a link that %s leaves the drawer open', async (_, click) => {
	const onopenchange = await openDrawer();

	keepPage();
	await click();

	expect(drawerElement().open).toBe(true);
	expect(changes(onopenchange)).toEqual(['open by trigger']);
});

test('popstate closes the drawer, also without the Navigation API', async () => {
	vi.stubGlobal('navigation', undefined);
	onTestFinished(() => {
		vi.unstubAllGlobals();
	});

	const onopenchange = await openDrawer();

	window.dispatchEvent(new PopStateEvent('popstate'));

	await expect.element(drawer()).not.toBeInTheDocument();
	expect(changes(onopenchange)).toEqual(['open by trigger', 'closed by navigation']);
});

test("the Navigation API's navigate closes the drawer, but not a download", async () => {
	const navigation = stubNavigation();
	const download = Object.assign(new Event('navigate'), { downloadRequest: '' });
	const onopenchange = await openDrawer();

	navigation.dispatchEvent(download);

	expect(changes(onopenchange)).toEqual(['open by trigger']);

	navigation.dispatchEvent(new Event('navigate'));

	await expect.element(drawer()).not.toBeInTheDocument();
	expect(changes(onopenchange)).toEqual(['open by trigger', 'closed by navigation']);
});

test('closeOnNavigate: false keeps the drawer open on every navigation', async () => {
	const navigation = stubNavigation();
	const onopenchange = await openDrawer({ closeOnNavigate: false });

	keepPage();
	await link('Plain').click();
	window.dispatchEvent(new PopStateEvent('popstate'));
	navigation.dispatchEvent(new Event('navigate'));

	expect(drawerElement().open).toBe(true);
	expect(changes(onopenchange)).toEqual(['open by trigger']);
});

test('visible: false closes the dialog without changing the open state', async () => {
	const onopenchange = vi.fn();
	const screen = await render(AppShellDrawerTestHost, { onopenchange });

	await trigger().click();
	await screen.rerender({ visible: false });

	await expect.element(drawer()).not.toBeInTheDocument();
	expect(trigger()).toHaveAttribute('aria-expanded', 'false');

	await screen.rerender({ visible: true });

	await expect.element(drawer()).toBeVisible();
	expect(changes(onopenchange)).toEqual(['open by trigger']);
});

test('a drawer without a label throws', async () => {
	const thrown = await render(AppShellDrawerTestHost, { label: null }).catch((error) => error);

	expect(thrown).toBeInstanceOf(AppShellError);
	expect(thrown).toMatchObject({
		code: 'missing-label',
		message: expect.stringMatching(/^AppShell: region "nav" is a drawer and needs a label\./)
	});
});
