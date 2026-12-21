// Toasts with room around their text, to press on; shared by the Toaster's pointer tests.
import type { Point } from '@tosic/uikit-core/attachments';
import { addStyles } from './styles.js';
import { renderToaster, toastElement, type HostProps } from './toaster-fixtures.js';

/** A toaster whose toasts have room around their text. */
export async function renderRoomy(props: HostProps = {}) {
	addStyles('[data-ui-toast] { width: 300px; height: 60px; padding: 20px }');

	return renderToaster(props);
}

/** A place in the padding of the toast with this text. */
export function blank(title: string): Point {
	const { left, top } = toastElement(title).getBoundingClientRect();

	return { x: left + 150, y: top + 8 };
}

/** The point this many pixels to the right. */
export const right = ({ x, y }: Point, by: number): Point => ({ x: x + by, y });
