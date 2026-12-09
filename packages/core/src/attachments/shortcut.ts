import type { Attachment } from '../attachment.js';

export type ShortcutScope = 'focus-within' | 'document';

export type ShortcutOptions = {
	/** Listens on the attached subtree or the owning document. @default 'focus-within' */
	scope?: ShortcutScope;
	/** Allows shortcuts originating in inputs, textareas, selects, or editable content. @default false */
	allowInEditable?: boolean;
	/** Allows repeated keydown events while the key is held. @default false */
	repeat?: boolean;
	/** Prevents the matched browser action. @default true */
	preventDefault?: boolean;
	stopPropagation?: boolean;
	capture?: boolean;
	disabled?: boolean;
};

type ParsedShortcut = {
	key: string;
	alt: boolean;
	ctrl: boolean;
	meta: boolean;
	shift: boolean;
	mod: boolean;
};

const keyAliases: Record<string, string> = {
	esc: 'escape',
	space: ' ',
	spacebar: ' ',
	return: 'enter',
	cmd: 'meta',
	command: 'meta',
	control: 'ctrl',
	option: 'alt'
};

function normalize(value: string): string {
	const normalized = value.trim().toLocaleLowerCase();

	return keyAliases[normalized] ?? normalized;
}

function parseShortcut(shortcut: string): ParsedShortcut {
	const parts = shortcut.split('+').map(normalize).filter(Boolean);
	const parsed: ParsedShortcut = {
		key: '',
		alt: false,
		ctrl: false,
		meta: false,
		shift: false,
		mod: false
	};

	for (const part of parts) {
		if (
			part === 'alt' ||
			part === 'ctrl' ||
			part === 'meta' ||
			part === 'shift' ||
			part === 'mod'
		) {
			parsed[part] = true;
		} else if (!parsed.key) {
			parsed.key = part;
		} else {
			throw new Error(`Invalid keyboard shortcut: ${shortcut}`);
		}
	}

	if (!parsed.key) throw new Error(`Keyboard shortcut requires a non-modifier key: ${shortcut}`);

	return parsed;
}

function isApplePlatform(): boolean {
	const navigatorWithData = navigator as Navigator & {
		userAgentData?: { platform?: string };
	};
	const platform = navigatorWithData.userAgentData?.platform ?? navigator.platform;

	return /mac|iphone|ipad|ipod/i.test(platform);
}

function editable(target: EventTarget | null): boolean {
	if (!(target instanceof Element)) return false;

	return Boolean(
		target.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"])')
	);
}

function matches(event: KeyboardEvent, shortcut: ParsedShortcut): boolean {
	const apple = isApplePlatform();
	const expectedCtrl = shortcut.ctrl || (shortcut.mod && !apple);
	const expectedMeta = shortcut.meta || (shortcut.mod && apple);

	return (
		normalize(event.key) === shortcut.key &&
		event.altKey === shortcut.alt &&
		event.ctrlKey === expectedCtrl &&
		event.metaKey === expectedMeta &&
		event.shiftKey === shortcut.shift
	);
}

export function shortcut(
	keys: string,
	handler: (event: KeyboardEvent) => void,
	options: ShortcutOptions = {}
): Attachment<HTMLElement> {
	const parsed = parseShortcut(keys);

	return (element) => {
		if (options.disabled) return;

		const target: HTMLElement | Document =
			options.scope === 'document' ? element.ownerDocument : element;
		const handleKeyDown = (event: KeyboardEvent) => {
			if (event.defaultPrevented || (!options.repeat && event.repeat)) return;
			if (!options.allowInEditable && editable(event.target)) return;
			if (!matches(event, parsed)) return;

			if (options.preventDefault ?? true) event.preventDefault();
			if (options.stopPropagation) event.stopPropagation();
			handler(event);
		};
		const listenerOptions = { capture: options.capture ?? false };

		target.addEventListener('keydown', handleKeyDown as EventListener, listenerOptions);

		return () => {
			target.removeEventListener('keydown', handleKeyDown as EventListener, listenerOptions);
		};
	};
}
