import type { Attachment } from '../attachment.js';

/**
 * Where a shortcut listens. `'focus-within'` only sees key presses while focus is inside the
 * attached element; `'document'` listens on the whole owning document.
 */
export type ShortcutScope = 'focus-within' | 'document';

/** Options for {@link shortcut}. */
export type ShortcutOptions = {
	/** Listens on the attached subtree or the owning document. @default 'focus-within' */
	scope?: ShortcutScope;
	/** Allows shortcuts originating in inputs, textareas, selects, or editable content. @default false */
	allowInEditable?: boolean;
	/** Allows repeated keydown events while the key is held. @default false */
	repeat?: boolean;
	/** Prevents the matched browser action. @default true */
	preventDefault?: boolean;
	/** Stops the matched event from propagating further. @default false */
	stopPropagation?: boolean;
	/** Listens in the capture phase instead of the bubble phase. @default false */
	capture?: boolean;
	/** Skips the attachment when true. Read when the element mounts. @default false */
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

/**
 * Runs `handler` when the key combination is pressed.
 *
 * `keys` is a `+`-separated combination such as `'mod+k'` or `'shift+?'`. Modifiers are `alt`,
 * `ctrl`, `meta` and `shift` (aliases `option`, `control`, `cmd`, `command`), plus `mod`, which
 * means Cmd on Apple platforms and Ctrl elsewhere. Exactly one non-modifier key is required, matched
 * case-insensitively against `event.key` (aliases: `esc`, `space`, `return`). Modifiers must match
 * exactly, so `'k'` does not fire for Ctrl+K. Events already default-prevented are ignored. The
 * combination is parsed immediately and throws on an invalid string.
 *
 * @param keys Key combination, e.g. `'mod+shift+p'`.
 * @param handler Called with the `keydown` event.
 *
 * @example
 * <div {@attach shortcut('mod+k', openPalette, { scope: 'document' })} />
 */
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
