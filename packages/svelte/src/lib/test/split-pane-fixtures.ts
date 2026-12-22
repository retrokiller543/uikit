// Shared by the SplitPane tests; excluded from the package.
import type { ComponentProps } from 'svelte';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-svelte';
import type { Point } from '@tosic/uikit-core/attachments';
import SplitPaneTestHost from '../components/split-pane/SplitPaneTestHost.svelte';
import { centre } from './sortable-fixtures.js';

/** The props of the test host. */
export type HostProps = ComponentProps<typeof SplitPaneTestHost>;

/** The pane list of the host. */
export type HostPanes = HostProps['panes'];

/** Pixels the panes share in a host that {@link renderSplit} renders. */
export const ROOM = 300;

/** Pixels a separator is thick without a theme. */
const THICKNESS = 8;

/** Panes with these ids and nothing else, or with these members. */
export const panesOf = (...panes: (string | Partial<HostPanes[number]>)[]): HostPanes =>
	panes.map((pane, index) => {
		const members = typeof pane === 'string' ? { id: pane } : pane;
		const id = members.id ?? 'abcdef'[index];

		return { id, label: id.toUpperCase(), ...members };
	});

/** The length that gives this many panes this much room beside their separators. */
export const lengthFor = (count: number, room = ROOM) => `${room + (count - 1) * THICKNESS}px`;

/** Renders the host so that its panes share {@link ROOM} pixels along the orientation. */
export async function renderSplit(props: HostProps) {
	const length = lengthFor(props.panes.length);
	const size = props.orientation === 'vertical' ? { height: length } : { width: length };

	return render(SplitPaneTestHost, { ...size, ...props });
}

/** The root of the host's SplitPane. */
export const rootElement = () => document.querySelector<HTMLElement>('[data-testid="split"]')!;

const parts = (part: string, root: HTMLElement) =>
	[...root.children].filter((child) =>
		child.hasAttribute(`data-ui-split-pane-${part}`)
	) as HTMLElement[];

/** The panes of a SplitPane, without those of nested ones. */
export const paneElements = (root = rootElement()) => parts('pane', root);

/** The separators of a SplitPane, without those of nested ones. */
export const separators = (root = rootElement()) => parts('separator', root);

/** The pixels each pane takes along the orientation, as the browser laid it out. */
export function pixels(root = rootElement()): number[] {
	const side = root.dataset.orientation === 'vertical' ? 'height' : 'width';

	return paneElements(root).map((pane) => pane.getBoundingClientRect()[side]);
}

/** The sizes of the panes as rounded percentages of {@link ROOM}. */
export const percentages = () => pixels().map((size) => Math.round((size / ROOM) * 1000) / 10);

/** The ids of the panes the markup marks as collapsed, by their field's label. */
export const collapsedPanes = () =>
	paneElements()
		.filter((pane) => pane.hasAttribute('data-collapsed'))
		.map((pane) => pane.querySelector('input')!.getAttribute('aria-label')!.replace('Field ', ''));

/** The centre of a separator, and the point this far from it. */
export function path(separator: HTMLElement, by: Partial<Point>): [from: Point, to: Point] {
	const from = centre(separator);

	return [from, { x: from.x + (by.x ?? 0), y: from.y + (by.y ?? 0) }];
}

/** Waits until resize observers have run and the state they set is in the DOM. */
export async function settle(): Promise<void> {
	for (let turn = 0; turn < 3; turn++)
		await new Promise((resolve) => requestAnimationFrame(resolve));
}

/** Presses keys, such as `'{Enter}'`, on the separator at this index. */
export async function press(index: number, keys: string): Promise<void> {
	separators()[index].focus();
	await userEvent.keyboard(keys);
}

/** Three panes of 30, 40 and 30 percent that are at least 20; those named can collapse. */
export const three = (...collapsible: string[]): HostPanes =>
	panesOf(
		...[30, 40, 30].map((size, at) => ({
			size,
			min: 20,
			collapsible: collapsible.includes('abc'[at])
		}))
	);
