<!--
	@component
	One toast of a Toaster, with its timer, announcement and exit. Not exported.
-->
<script lang="ts">
	import { untrack } from 'svelte';
	import { isComposing } from '../../utils/composing.js';
	import type { Announcer } from './announce.js';
	import { afterExit } from './exit.js';
	import type { ToastInteraction } from './interaction.svelte.js';
	import { createPausableTimer } from './timer.js';
	import type { ToastPlace, ToastStack } from './stack.svelte.js';
	import type { ToasterInternals } from './store.svelte.js';
	import { swipeAway } from './swipe.js';
	import type {
		Toast,
		ToastButton,
		ToastDismissReason,
		ToasterProps,
		ToastLabels,
		ToastPosition
	} from './types.js';

	type Props = Pick<ToasterProps, 'item' | 'icon'> & {
		toast: Toast;
		hidden: boolean;
		position: ToastPosition;
		duration: number;
		closeButton: boolean;
		labels: ToastLabels;
		internals: ToasterInternals;
		interaction: ToastInteraction;
		stack: ToastStack;
		announce: Announcer['announce'];
	};

	const uid = $props.id();

	let {
		toast,
		hidden: overLimit,
		position,
		duration: defaultDuration,
		closeButton,
		labels,
		internals,
		interaction,
		stack,
		announce,
		item,
		icon
	}: Props = $props();

	const key = untrack(() => toast.key);
	const follow = untrack(() => interaction).item(key);
	const measure = untrack(() => stack).measure(key);
	const timer = createPausableTimer(() => close('timeout'));
	const swipe = swipeAway({
		position: () => position,
		onswipe: (swiping) => interaction.swipe(key, swiping),
		ondismiss: () => close('swipe')
	});

	let element: HTMLLIElement;
	let lastHidden = true;
	let lastPlace: ToastPlace = { index: 0, offset: 0, front: 0, expanded: false };

	const open = $derived(toast.state === 'open');
	/** A toast that closes stays shown or hidden as it was; one that was never open here is hidden. */
	const hidden = $derived.by(() => (lastHidden = open ? overLimit : lastHidden));
	/** A toast that closes keeps its last place, so it leaves from where it was. */
	const place = $derived.by(() => (lastPlace = stack.place(key) ?? lastPlace));
	const dismissible = $derived(toast.dismissible ?? true);
	const title = $derived(toast.title || (toast.loading ? labels.loading : ''));
	const content = $derived(toast.content ?? item);
	const spoken = $derived(open ? [title, toast.description].filter(Boolean).join('\n') : '');
	const duration = $derived(
		toast.loading ? Infinity : (toast.duration ?? (toast.action ? Infinity : defaultDuration))
	);

	function close(reason: ToastDismissReason): void {
		internals.close(key, reason);
	}

	const dismiss = () => close('close');

	function press(event: MouseEvent, button: ToastButton, reason: 'action' | 'cancel'): void {
		button.onclick?.(event);
		if (!event.defaultPrevented) close(reason);
	}

	/**
	 * Escape in a toast never reaches a dialog around it, even when the toast cannot be dismissed.
	 * An open popover inside the toast takes it first, through the browser.
	 */
	function handleKeydown(event: KeyboardEvent): void {
		if (event.key !== 'Escape' || event.defaultPrevented || isComposing(event)) return;

		if (element.querySelector(':popover-open:not([popover=manual])')) return;

		event.preventDefault();
		if (dismissible) close('escape');
	}

	$effect(() => {
		if (hidden || interaction.held) timer.pause();
		else timer.resume();
	});

	$effect(() => {
		if (toast.state !== 'open') return;

		timer.start(duration);

		return () => timer.stop();
	});

	$effect(() => {
		if (spoken) announce(spoken, untrack(() => toast.announcement) ?? 'polite');
	});

	$effect(() => {
		if (open) return;

		if (hidden) internals.remove(key);
		else void afterExit(element, () => internals.remove(key));
	});
</script>

<!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions: a toast takes focus, so it can be read, held open and closed with Escape -->
<li
	bind:this={element}
	{@attach follow}
	{@attach measure}
	{@attach open && !hidden && dismissible && swipe}
	tabindex="0"
	inert={!open || hidden}
	aria-labelledby={content || !title ? undefined : `${uid}-title`}
	aria-describedby={content || !toast.description ? undefined : `${uid}-description`}
	onkeydown={handleKeydown}
	data-ui-toast
	data-state={toast.state}
	data-variant={toast.variant ?? 'neutral'}
	data-loading={toast.loading ? '' : undefined}
	data-dismissible={dismissible ? '' : undefined}
	data-hidden={hidden ? '' : undefined}
	data-front={!hidden && place.index === 0 ? '' : undefined}
	data-expanded={place.expanded ? '' : undefined}
	style:--ui-toast-index={place.index}
	style:--ui-toast-offset="{place.offset}px"
	style:--ui-toast-front-size="{place.front}px"
	data-has-icon={toast.icon || icon ? '' : undefined}
>
	{#if toast.icon || icon}
		<div data-ui-toast-icon>
			{#if toast.icon}{@render toast.icon()}{:else}{@render icon?.(toast)}{/if}
		</div>
	{/if}
	<div data-ui-toast-content>
		{#if content}
			{@render content({ toast, dismiss })}
		{:else}
			{#if title}<div id="{uid}-title" data-ui-toast-title>{title}</div>{/if}
			{#if toast.description}
				<div id="{uid}-description" data-ui-toast-description>{toast.description}</div>
			{/if}
		{/if}
	</div>
	{#if toast.action || toast.cancel}
		{@const { action, cancel } = toast}
		<div data-ui-toast-actions>
			{#if action}
				<button
					type="button"
					data-ui-toast-action
					onclick={(event) => press(event, action, 'action')}
				>
					{action.label}
				</button>
			{/if}
			{#if cancel}
				<button
					type="button"
					data-ui-toast-cancel
					onclick={(event) => press(event, cancel, 'cancel')}
				>
					{cancel.label}
				</button>
			{/if}
		</div>
	{/if}
	{#if closeButton && dismissible}
		<button type="button" data-ui-toast-close aria-label={labels.close} onclick={dismiss}>
			<span aria-hidden="true">×</span>
		</button>
	{/if}
</li>
