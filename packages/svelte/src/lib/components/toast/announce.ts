import type { Attachment } from 'svelte/attachments';
import type { ToastAnnouncement } from './types.js';

/**
 * Milliseconds before a text is written. A live region that was only just mounted, or moved into
 * a dialog that just opened, is not listened to yet.
 */
const WRITE_DELAY = 100;

/** Milliseconds a text stays, so it is gone before someone browses to it. */
const CLEAR_DELAY = 1000;

/** Writes texts to a polite and an assertive live region. */
export type Announcer = {
	/** Makes the element the live region for this politeness. */
	region(politeness: ToastAnnouncement): Attachment<HTMLElement>;
	/** Announces a text once, after a short delay. */
	announce(text: string, politeness: ToastAnnouncement): void;
	/** Drops what is still waiting to be written or cleared. */
	stop(): void;
};

/**
 * Makes an {@link Announcer}. Each text is an element of its own, so that texts written together
 * are all read and the same text twice is read twice.
 */
export function createAnnouncer(): Announcer {
	const regions = new Map<ToastAnnouncement, HTMLElement>();
	const waiting = new Set<ReturnType<typeof setTimeout>>();

	function later(run: () => void, delay: number): void {
		const handle = setTimeout(() => {
			waiting.delete(handle);
			run();
		}, delay);

		waiting.add(handle);
	}

	return {
		region: (politeness) => (element) => {
			regions.set(politeness, element);

			return () => regions.delete(politeness);
		},
		announce(text, politeness) {
			later(() => {
				const region = regions.get(politeness);
				if (!region) return;

				const message = region.ownerDocument.createElement('div');

				message.textContent = text;
				region.append(message);
				later(() => message.remove(), CLEAR_DELAY);
			}, WRITE_DELAY);
		},
		stop() {
			for (const handle of waiting) clearTimeout(handle);

			waiting.clear();
		}
	};
}
