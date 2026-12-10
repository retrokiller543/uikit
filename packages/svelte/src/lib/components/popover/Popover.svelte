<!--
	@component
	An anchored, non-modal `role="dialog"` for interactive supplementary content such as a compact
	picker, inspector or rich disclosure. Use Menu for menu semantics, the `tooltip` attachment for a
	plain text hint, and Dialog when the background must become inert.

	`trigger` and `content` are required snippets. Render one real focusable control from `trigger`
	and apply `{@attach attachment}` to it. The attachment only registers the control: it is the
	anchor, and it gets `aria-haspopup="dialog"`, `aria-expanded` and `aria-controls`, and an `id` if
	it had none, which names the panel. It installs no click, hover, focus or timing policy; the
	consumer wires the supplied `show`, `close` and `toggle` to the events it wants.

	The panel is one element, the component's root `data-ui-popover`, rendered in place right after
	the trigger and shown in the top layer by the native Popover API, so Tab leaves the trigger into
	the panel. It is the `role="dialog"` element, with `tabindex="-1"`, and is named by the trigger
	unless you pass `aria-label` or `aria-labelledby`. The consumer's `class`, ARIA and every other
	attribute go to it; `id` and `role` are the component's. It also carries the floating layer's
	attributes: `data-ui-floating-layer`, `data-kind="popover"`, `data-placement` for the side used
	and `data-ready` once positioned, and `popover` (`auto`, or `manual` when `closeOnOutside` is off). Its content sits in a scrolling `data-ui-floating-content`
	child, so the panel stays inside the viewport when its content is tall.

	With `autoFocus`, when the panel opens from the trigger, focus moves to the content's
	`[autofocus]` element, else its first focusable element, else the panel itself. That applies when
	focus is in the trigger, or in `<body>` because the browser (Safari) does not focus a clicked
	button. It does not trap focus or inert the page; with `closeOnOutside`, moving focus to an element outside
	the panel and the trigger closes it.

	Escape, a press outside and focus moving outside close the panel, and `onopenchange`
	reports source `'escape'` or `'outside'`. A press on the trigger toggles, as its click handler
	decides. Whenever the panel closes with focus inside, focus returns to the trigger, whoever
	closed it (Escape, `close()`, the parent setting `open` or `disabled`), except after an outside
	press or focus moving outside. `closeOnEscape` and `closeOnOutside` switch those paths off independently, and `bind:open`
	makes the state external. A popover opened inside another popover's panel keeps the outer one
	open, and Escape closes only the innermost.

	@example
	```svelte
	<script lang="ts">
		import { Popover } from '@tosic/uikit-svelte/popover';

		let open = $state(false);
	</script>

	<Popover bind:open placement="bottom-right">
		{#snippet trigger({ attachment, toggle })}
			<button type="button" onclick={toggle} {@attach attachment}>Account details</button>
		{/snippet}
		{#snippet content({ close })}
			<p>Available balance: $1,240</p>
			<button type="button" onclick={close}>Done</button>
		{/snippet}
	</Popover>
	```
-->
<script lang="ts">
	import { untrack } from 'svelte';
	import type { Attachment } from 'svelte/attachments';
	import { floatingLayer, type FloatingDismissSource } from '../../floating/index.js';
	import type {
		PopoverContentState,
		PopoverOpenChangeSource,
		PopoverProps,
		PopoverTriggerState
	} from './types.js';

	const uid = $props.id();
	const id = `ui-popover-${uid}`;
	const focusableSelector = [
		'a[href]',
		'button:not([disabled])',
		'input:not([disabled]):not([type="hidden"])',
		'select:not([disabled])',
		'textarea:not([disabled])',
		'[tabindex]:not([tabindex="-1"])'
	].join(',');

	let {
		trigger,
		content,
		open = $bindable(),
		disabled = false,
		placement = 'bottom',
		offset = 8,
		viewportPadding = 8,
		autoFocus = true,
		closeOnEscape = true,
		closeOnOutside = true,
		onopenchange,
		...rest
	}: PopoverProps = $props();

	let triggerElement = $state.raw<HTMLElement>();
	let panelElement = $state.raw<HTMLElement>();
	let openedBy: PopoverOpenChangeSource | undefined;

	const popover = $derived(closeOnOutside ? 'auto' : 'manual');
	const visible = $derived(Boolean(open) && !disabled);
	// The id the trigger has, or the effect below gives it, known as soon as it attaches.
	const triggerId = $derived(triggerElement ? triggerElement.id || `${id}-trigger` : undefined);
	const labelledby = $derived(
		rest['aria-labelledby'] ?? (rest['aria-label'] ? undefined : triggerId)
	);

	function setOpen(next: boolean, source: PopoverOpenChangeSource): void {
		if (next === Boolean(open) || (next && disabled)) return;

		openedBy = next ? source : undefined;
		open = next;

		if (triggerElement) onopenchange?.({ open: next, source, trigger: triggerElement });
	}

	const attachTrigger: Attachment<HTMLElement> = (element) => {
		triggerElement = element;

		return () => {
			if (triggerElement === element) triggerElement = undefined;
		};
	};

	// The trigger's ARIA, restored to what the consumer had when it detaches or the state changes.
	$effect(() => {
		const element = triggerElement;

		if (!element) return;

		const names = ['id', 'aria-haspopup', 'aria-controls', 'aria-expanded'];
		const original = names.map((name) => element.getAttribute(name));

		if (!element.id) element.id = `${id}-trigger`;
		element.setAttribute('aria-haspopup', 'dialog');
		element.setAttribute('aria-controls', id);
		element.setAttribute('aria-expanded', String(visible));

		return () => {
			names.forEach((name, index) => {
				if (original[index] === null) element.removeAttribute(name);
				else element.setAttribute(name, original[index]);
			});
		};
	});

	// Focus moves in when the panel opens from the trigger, where the browser left focus on it, or on
	// <body> (Safari does not focus a clicked button).
	const autofocus: Attachment<HTMLElement> = (element) =>
		untrack(() => {
			const { activeElement, body } = element.ownerDocument;
			const fromTrigger =
				triggerElement?.contains(activeElement) ||
				(openedBy === 'trigger' && activeElement === body);

			// The marker belongs to this opening only.
			openedBy = undefined;

			if (!autoFocus || !fromTrigger) return;

			// After the layer, attached before this, has shown the panel.
			queueMicrotask(() => {
				(
					element.querySelector<HTMLElement>('[autofocus]') ??
					element.querySelector<HTMLElement>(focusableSelector) ??
					element
				).focus();
			});
		});

	// A `manual` layer has no browser Escape handling, so the component closes itself. An `auto`
	// layer closes on a keydown nobody cancelled, so with Escape off the keydown is cancelled
	// wherever focus is (trigger, panel or elsewhere), also when the layer is `manual`. The listener
	// runs first (capture), before an enclosing dialog looks at the event. A popover layer open
	// inside the panel owns Escape: this one does nothing and lets it close first.
	$effect(() => {
		if (!visible || (closeOnEscape && closeOnOutside)) return;

		const escape = (event: KeyboardEvent) => {
			if (event.key !== 'Escape' || event.defaultPrevented) return;
			if (panelElement?.querySelector(':popover-open')) return;

			event.preventDefault();
			if (closeOnEscape) setOpen(false, 'escape');
		};

		document.addEventListener('keydown', escape, true);

		return () => document.removeEventListener('keydown', escape, true);
	});

	// Focus landing outside the panel and the trigger closes it, like a press outside, unless the
	// focus moved because of a pointer press: the layer's outside-press handling owns presses, and
	// closing here would let the pressed control's click reopen the panel. <body> and `null` are a
	// press on empty space, which that handling owns too.
	$effect(() => {
		if (!visible || !closeOnOutside || !panelElement) return;

		const panel = panelElement;
		let pressing = false;
		let timer: ReturnType<typeof setTimeout> | undefined;
		const press = () => {
			clearTimeout(timer);
			pressing = true;
		};
		// A touch press focuses after its pointerup, so the press ends a task later.
		const release = () => {
			clearTimeout(timer);
			timer = setTimeout(() => (pressing = false));
		};
		const focusIn = (event: FocusEvent) => {
			const target = event.target;

			if (pressing) return;

			if (!(target instanceof Node) || target === document.body) return;
			if (panel.contains(target) || triggerElement?.contains(target)) return;

			setOpen(false, 'outside');
		};

		document.addEventListener('pointerdown', press, true);
		document.addEventListener('pointerup', release, true);
		document.addEventListener('pointercancel', release, true);
		document.addEventListener('focusin', focusIn);

		return () => {
			clearTimeout(timer);
			document.removeEventListener('pointerdown', press, true);
			document.removeEventListener('pointerup', release, true);
			document.removeEventListener('pointercancel', release, true);
			document.removeEventListener('focusin', focusIn);
		};
	});

	function dismiss(source: FloatingDismissSource): void {
		setOpen(false, source);
	}

	const triggerState: PopoverTriggerState = {
		attachment: attachTrigger,
		get open() {
			return visible;
		},
		show: () => setOpen(true, 'trigger'),
		close: () => setOpen(false, 'trigger'),
		toggle: () => setOpen(!open, 'trigger')
	};

	const contentState: PopoverContentState = {
		get open() {
			return visible;
		},
		show: () => setOpen(true, 'content'),
		close: () => setOpen(false, 'content'),
		toggle: () => setOpen(!open, 'content')
	};
</script>

{@render trigger(triggerState)}
{#if visible}
	<div
		{...rest}
		{id}
		role="dialog"
		tabindex="-1"
		aria-labelledby={labelledby}
		data-ui-popover
		data-ui-floating-layer
		data-kind="popover"
		{popover}
		bind:this={panelElement}
		{@attach floatingLayer(() => ({
			anchor: triggerElement,
			placement,
			offset,
			viewportPadding,
			// Bounds the panel to the viewport and makes its content scroll inside it.
			maxHeight: '100dvh',
			mode: popover,
			onDismiss: dismiss
		}))}
		{@attach autofocus}
	>
		<div data-ui-floating-content>
			{@render content(contentState)}
		</div>
		<span data-ui-floating-arrow aria-hidden="true"></span>
	</div>
{/if}
