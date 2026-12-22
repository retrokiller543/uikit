<!--
	@component
	The modal behind Dialog, ConfirmDialog, Sheet, CommandPalette and the AppShell drawer. Not exported: it takes the `kind` that names
	its markup and the `dialogRole` the wrappers set, and leaves everything else to Dialog's public
	props.
-->
<script lang="ts">
	import './dialog.css';
	import { onDestroy, tick, untrack } from 'svelte';
	import type { Attachment } from 'svelte/attachments';
	import { lockDocumentScroll } from '@tosic/uikit-core/overlays';
	import type { DialogBaseProps } from './internal.js';
	import { claimAttributes } from './trigger.js';
	import type {
		DialogCloseRequestEvent,
		DialogContentProps,
		DialogOpenChangeSource,
		DialogTriggerProps
	} from './types.js';

	const uid = $props.id();

	let {
		kind,
		dialogRole = 'dialog',
		trigger,
		title,
		label,
		description,
		body,
		footer,
		open = $bindable(),
		closeOnEscape = true,
		closeOnOutside = false,
		restoreFocus = true,
		returnFocusTo,
		preventScroll = true,
		size,
		onopenchange,
		onrequestclose,
		onclose,
		onpointerdown,
		id: suppliedId,
		...rest
	}: DialogBaseProps = $props();

	const id = $derived(suppliedId ?? `ui-${kind}-${uid}`);
	const titleId = $derived(`${id}-title`);
	const descriptionId = $derived(`${id}-description`);
	const isOpen = $derived(open === true);
	// A `data-ui-<kind>` attribute for the root, `data-ui-<kind>-<part>` for a part.
	const mark = (part?: string) => ({ [`data-ui-${kind}${part ? `-${part}` : ''}`]: '' });

	let element: HTMLDialogElement | undefined;
	let triggerElement = $state.raw<HTMLElement>();
	let returnFocus: HTMLElement | undefined;
	let pendingSource: DialogOpenChangeSource | undefined;
	let pendingReturnValue = '';
	let releaseScrollLock: (() => void) | undefined;
	let destroyed = false;
	// Set when a keydown already asked `onrequestclose` about Escape, so `cancel` doesn't ask twice.
	let escapeAsked = false;
	let pressedInside = false;

	function emitOpenChange(nextOpen: boolean, source: DialogOpenChangeSource): void {
		if (element) onopenchange?.({ open: nextOpen, source, dialog: element });
	}

	function show(source: DialogOpenChangeSource): void {
		if (isOpen) return;

		pendingSource = source;
		open = true;
	}

	function close(returnValue = '', source: DialogOpenChangeSource = 'programmatic'): void {
		if (!isOpen && !element?.open) return;

		pendingSource = source;
		pendingReturnValue = returnValue;

		if (element?.open) element.close(returnValue);
		else open = false;
	}

	function requestClose(
		returnValue = '',
		source: 'programmatic' | 'outside' = 'programmatic'
	): void {
		if (!element?.open) return;

		pendingSource = source;
		pendingReturnValue = returnValue;

		const native: Omit<HTMLDialogElement, 'requestClose'> & {
			requestClose?: (returnValue?: string) => void;
		} = element;

		if (typeof native.requestClose === 'function') native.requestClose(returnValue);
		else if (element.dispatchEvent(new Event('cancel', { cancelable: true }))) {
			element.close(returnValue);
		}

		// A veto leaves the dialog open; nothing may carry over into the next close.
		if (element.open) {
			pendingSource = undefined;
			pendingReturnValue = '';
		}
	}

	// Runs again when `open` changes, so the native dialog follows the bound state.
	const sync: Attachment<HTMLDialogElement> = (node) => {
		element = node;

		if (isOpen && !node.open) {
			const source = pendingSource;

			const active = node.ownerDocument.activeElement;

			// Safari doesn't focus a clicked button, so the opener is the trigger, not the active element.
			returnFocus =
				(source === 'trigger' ? triggerElement : undefined) ??
				returnFocusTo ??
				(active instanceof HTMLElement && active !== node.ownerDocument.body ? active : undefined);
			node.returnValue = '';
			try {
				node.showModal();
			} catch (error) {
				open = false;
				pendingSource = undefined;
				throw error;
			}
			if (preventScroll) releaseScrollLock = lockDocumentScroll(node.ownerDocument);
			if (source) untrack(() => emitOpenChange(true, source));
			pendingSource = undefined;
		} else if (!isOpen && node.open) {
			pendingSource ??= 'programmatic';
			node.close(pendingReturnValue);
		}
	};

	const attachment: Attachment<HTMLElement> = (node) => {
		const toggle = () => (isOpen ? close('', 'trigger') : show('trigger'));
		const release = claimAttributes(node, {
			id: node.id ? undefined : `${id}-trigger`,
			'aria-haspopup': 'dialog',
			'aria-controls': id
		});

		triggerElement = node;
		node.addEventListener('click', toggle);

		return () => {
			node.removeEventListener('click', toggle);
			release();
			if (triggerElement === node) triggerElement = undefined;
		};
	};

	$effect(() => {
		const node = triggerElement;

		if (!node) return;

		return claimAttributes(node, { 'aria-expanded': String(isOpen) });
	});

	// Asks `onrequestclose`; false when the close must not happen.
	function allowClose(source: DialogOpenChangeSource, dialog: HTMLDialogElement): boolean {
		let defaultPrevented = false;
		const request: DialogCloseRequestEvent = {
			source: source === 'outside' || source === 'escape' ? source : 'programmatic',
			returnValue: source === 'escape' && kind === 'confirm-dialog' ? 'cancel' : pendingReturnValue,
			dialog,
			get defaultPrevented() {
				return defaultPrevented;
			},
			preventDefault() {
				defaultPrevented = true;
			}
		};

		onrequestclose?.(request);

		return !(source === 'escape' && !closeOnEscape) && !defaultPrevented;
	}

	// Escape is decided on keydown, where a prevented event never becomes a close request, because
	// Chromium makes a second Escape without user activation in between uncancelable on `cancel`.
	// An open popover inside the dialog takes this Escape through the browser's close-watcher stack,
	// except a manual one, which has no close watcher.
	function handleKeydown(event: KeyboardEvent): void {
		if (event.key !== 'Escape' || event.defaultPrevented || event.isComposing) return;
		if (event.target instanceof Element && event.target.closest('dialog') !== event.currentTarget) {
			return;
		}

		if (element?.querySelector(':popover-open:not([popover=manual])')) return;

		if (allowClose('escape', event.currentTarget as HTMLDialogElement)) {
			escapeAsked = true;
			setTimeout(() => (escapeAsked = false));
		} else {
			event.preventDefault();
		}
	}

	// Close requests that don't come from a key: `requestClose`, an outside click, a gesture.
	function handleCancel(event: Event): void {
		const dialog = event.currentTarget as HTMLDialogElement;
		const source = pendingSource ?? 'escape';
		const asked = escapeAsked;

		escapeAsked = false;

		if (!asked && !allowClose(source, dialog)) {
			event.preventDefault();
			pendingSource = undefined;
			pendingReturnValue = '';
			return;
		}

		pendingSource = source;
	}

	function handleClose(event: Event): void {
		if (destroyed) return;

		const dialog = event.currentTarget as HTMLDialogElement;
		const source = pendingSource ?? 'native';
		const wasOpen = isOpen;
		const target = returnFocus?.isConnected ? returnFocus : triggerElement;

		// Escape answers a confirmation the way its Cancel button does; the browser doesn't carry a value.
		if (source === 'escape' && kind === 'confirm-dialog') dialog.returnValue = 'cancel';

		open = false;
		releaseScrollLock?.();
		releaseScrollLock = undefined;

		if (wasOpen) emitOpenChange(false, source);
		onclose?.({ source, returnValue: dialog.returnValue, dialog });

		pendingSource = undefined;
		pendingReturnValue = '';

		returnFocus = undefined;

		if (restoreFocus) {
			void tick().then(() => target?.isConnected && target.focus());
		}
	}

	function outsideBox(event: MouseEvent): boolean {
		if (!element) return false;

		const rect = element.getBoundingClientRect();

		return (
			event.clientX < rect.left ||
			event.clientX > rect.right ||
			event.clientY < rect.top ||
			event.clientY > rect.bottom
		);
	}

	/**
	 * Whether the pointer is at the backdrop. An element inside the dialog can lie outside its box, as
	 * a toast does, and a click that began or ended there lands on the dialog itself.
	 */
	function atBackdrop(event: MouseEvent): boolean {
		if (!element || event.target !== element || !outsideBox(event)) return false;

		const root = element.getRootNode() as Document | ShadowRoot;

		return root.elementFromPoint(event.clientX, event.clientY) === element;
	}

	function handlePointerdown(
		event: PointerEvent & { currentTarget: EventTarget & HTMLDialogElement }
	): void {
		onpointerdown?.(event);
		pressedInside = !atBackdrop(event);
	}

	// A click on the backdrop lands on the dialog itself, outside its box. One that began inside
	// (a text selection dragged out over the backdrop) does not count.
	function handleClick(event: MouseEvent): void {
		const startedInside = pressedInside;

		pressedInside = false;

		if (closeOnOutside && !startedInside && atBackdrop(event)) requestClose('', 'outside');
	}

	const triggerProps: DialogTriggerProps = {
		attachment,
		get open() {
			return isOpen;
		}
	};
	const contentProps: DialogContentProps = {
		close: (returnValue) => close(returnValue),
		requestClose: (returnValue) => requestClose(returnValue)
	};

	onDestroy(() => {
		destroyed = true;
		releaseScrollLock?.();
		if (element?.open) element.close();
	});
</script>

{#if trigger}
	{@render trigger(triggerProps)}
{/if}

<dialog
	{...rest}
	{id}
	role={dialogRole === 'dialog' ? undefined : dialogRole}
	aria-labelledby={title ? titleId : undefined}
	aria-label={title ? undefined : label}
	aria-describedby={description ? descriptionId : undefined}
	data-size={size}
	{...mark()}
	{@attach sync}
	onkeydown={handleKeydown}
	oncancel={handleCancel}
	onclose={handleClose}
	onpointerdown={handlePointerdown}
	onclick={handleClick}
>
	{#if title}
		<header {...mark('header')}>
			<h2 id={titleId} {...mark('title')}>
				{#if typeof title === 'string'}{title}{:else}{@render title()}{/if}
			</h2>
			{#if description}
				<p id={descriptionId} {...mark('description')}>
					{#if typeof description === 'string'}{description}{:else}{@render description()}{/if}
				</p>
			{/if}
		</header>
	{/if}

	{#if body}
		<div {...mark('body')}>
			{@render body(contentProps)}
		</div>
	{/if}

	{#if footer}
		<footer {...mark('footer')}>
			{@render footer(contentProps)}
		</footer>
	{/if}
</dialog>
