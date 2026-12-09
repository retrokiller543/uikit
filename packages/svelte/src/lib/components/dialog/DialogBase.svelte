<!--
	@component
	The modal behind Dialog, ConfirmDialog and Sheet. Not exported: it takes the `kind` that names
	its markup and the `dialogRole` the wrappers set, and leaves everything else to Dialog's public
	props.
-->
<script lang="ts">
	import './dialog.css';
	import { onDestroy, tick } from 'svelte';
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
		description,
		body,
		footer,
		open = $bindable(),
		closeOnEscape = true,
		closeOnOutside = false,
		restoreFocus = true,
		preventScroll = true,
		size,
		onopenchange,
		onrequestclose,
		onclose,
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
		element.requestClose(returnValue);
	}

	// Runs again when `open` changes, so the native dialog follows the bound state.
	const sync: Attachment<HTMLDialogElement> = (node) => {
		element = node;

		if (isOpen && !node.open) {
			const source = pendingSource;

			const active = node.ownerDocument.activeElement;

			returnFocus =
				active instanceof HTMLElement && active !== node.ownerDocument.body ? active : undefined;
			node.returnValue = '';
			try {
				node.showModal();
			} catch (error) {
				open = false;
				pendingSource = undefined;
				throw error;
			}
			if (preventScroll) releaseScrollLock = lockDocumentScroll(node.ownerDocument);
			if (source) emitOpenChange(true, source);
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

	function handleCancel(event: Event): void {
		const source = pendingSource ?? 'escape';
		let defaultPrevented = false;
		const request: DialogCloseRequestEvent = {
			source: source === 'outside' || source === 'escape' ? source : 'programmatic',
			returnValue: pendingReturnValue,
			dialog: event.currentTarget as HTMLDialogElement,
			get defaultPrevented() {
				return defaultPrevented;
			},
			preventDefault() {
				defaultPrevented = true;
			}
		};

		onrequestclose?.(request);

		if ((source === 'escape' && !closeOnEscape) || defaultPrevented) {
			event.preventDefault();
			pendingSource = undefined;
			pendingReturnValue = '';
		} else {
			pendingSource = source;
		}
	}

	function handleClose(event: Event): void {
		const dialog = event.currentTarget as HTMLDialogElement;
		const source = pendingSource ?? 'native';
		const wasOpen = isOpen;

		open = false;
		releaseScrollLock?.();
		releaseScrollLock = undefined;

		if (wasOpen) emitOpenChange(false, source);
		onclose?.({ source, returnValue: dialog.returnValue, dialog });

		pendingSource = undefined;
		pendingReturnValue = '';

		if (restoreFocus && !destroyed) {
			const target = returnFocus?.isConnected ? returnFocus : triggerElement;

			void tick().then(() => target?.isConnected && target.focus());
		}
	}

	// A click on the backdrop lands on the dialog itself, outside its box.
	function handleClick(event: MouseEvent): void {
		if (!closeOnOutside || event.target !== event.currentTarget || !element) return;

		const rect = element.getBoundingClientRect();

		if (
			event.clientX < rect.left ||
			event.clientX > rect.right ||
			event.clientY < rect.top ||
			event.clientY > rect.bottom
		) {
			requestClose('', 'outside');
		}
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
	aria-labelledby={titleId}
	aria-describedby={description ? descriptionId : undefined}
	data-size={size}
	{...mark()}
	{@attach sync}
	oncancel={handleCancel}
	onclose={handleClose}
	onclick={handleClick}
>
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
