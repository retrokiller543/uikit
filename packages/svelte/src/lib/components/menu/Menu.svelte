<!--
	@component
	A menu button: a trigger that opens a `role="menu"` of actions, rendered from `items`. Entries are
	items (`{ value, label, disabled?, variant?, keywords? }`), `{ type: 'separator' }` and
	`{ type: 'group', label, items }`. The optional `item` snippet replaces an item's content; it
	renders inside the item's button, so it must not contain interactive content.

	The `trigger` snippet receives an `attachment` for the consumer's own button. It adds
	`aria-haspopup="menu"`, `aria-expanded` and `aria-controls`, opens the menu on click, Enter, Space,
	ArrowDown (first item) and ArrowUp (last item), and names the menu after the button. Inside the
	menu the arrow keys move focus and wrap, Home and End jump to the ends, and typing matches an item's
	label or `keywords`; typing one character repeatedly cycles through the matches. Disabled items stay
	focusable but cannot be selected. Escape and Tab close the menu and return focus to the trigger;
	Tab then moves on from the trigger. A press outside closes it without moving focus. Focus also
	returns to the trigger when the menu is closed from outside, by `open` or `disabled`.

	`onselect` receives `{ item, source, preventDefault }` and runs before the menu closes. Calling
	`preventDefault()` keeps the menu open for that selection; `closeOnSelect={false}` keeps it open
	for all of them. Use `bind:open` to observe or drive the state, and `onopenchange` for changes the
	user makes. The menu renders in place, right after the trigger, as a native popover in the top
	layer, so it works inside a modal dialog, where Escape closes the menu and not the dialog.

	The consumer's `class` and every other attribute go to the `role="menu"` element, which is itself
	the floating layer (`data-ui-floating-layer`, `data-kind="menu"`).

	The component ships only the floating layer's structural CSS. A theme styles `[data-ui-menu]`, its
	parts, and the `data-variant`, `data-disabled` and `data-active` of each item.

	@example
	```svelte
	<Menu {items} onselect={({ item }) => run(item.value)}>
		{#snippet trigger({ attachment })}
			<button type="button" {@attach attachment}>Actions</button>
		{/snippet}
	</Menu>
	```
-->
<script lang="ts" generics="Item extends MenuItem">
	import { untrack } from 'svelte';
	import type { Attachment } from 'svelte/attachments';
	import { floatingLayer } from '../../floating/index.js';
	import { MenuController } from './menu-model.svelte.js';
	import MenuList from './MenuList.svelte';
	import type {
		MenuItem,
		MenuOpenChangeSource,
		MenuProps,
		MenuSelectEvent,
		MenuTriggerState
	} from './types.js';

	const uid = $props.id();
	const generatedTriggerId = `ui-menu-${uid}-trigger`;

	let {
		items,
		item,
		trigger,
		// `$bindable(false)` would reject a parent that binds `undefined`.
		open = $bindable(),
		disabled = false,
		placement = 'bottom',
		offset = 8,
		closeOnSelect = true,
		onopenchange,
		onselect,
		id = `ui-menu-${uid}`,
		...menuProps
	}: MenuProps<Item> = $props();

	let triggerElement = $state.raw<HTMLElement>();
	let pendingFocus: 'first' | 'last' = 'first';
	const visible = $derived(open === true && !disabled);

	function setOpen(next: boolean, source: MenuOpenChangeSource, restoreFocus: boolean): void {
		if (next === visible || (next && disabled)) return;

		open = next;
		if (triggerElement) onopenchange?.({ open: next, source, currentTarget: triggerElement });
		if (!next && restoreFocus) triggerElement?.focus();
	}

	function show(source: MenuOpenChangeSource, focus: 'first' | 'last'): void {
		pendingFocus = focus;
		setOpen(true, source, false);
	}

	const controller = new MenuController<Item>({
		entries: () => items,
		onselect(selected, source, element) {
			let prevented = false;
			const event: MenuSelectEvent<Item> = {
				item: selected,
				source,
				currentTarget: element,
				get defaultPrevented() {
					return prevented;
				},
				preventDefault() {
					prevented = true;
				}
			};

			onselect?.(event);
			if (!prevented && closeOnSelect) setOpen(false, 'select', true);
		}
	});

	const attachTrigger: Attachment<HTMLElement> = (element) => {
		const addedId = !element.id;
		if (addedId) element.id = generatedTriggerId;
		element.setAttribute('aria-haspopup', 'menu');
		triggerElement = element;

		const handleClick = () => {
			if (visible) setOpen(false, 'trigger', true);
			else show('trigger', 'first');
		};
		const handleKeyDown = (event: KeyboardEvent) => {
			if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
				event.preventDefault();
				show('keyboard', event.key === 'ArrowDown' ? 'first' : 'last');
			}
		};

		element.addEventListener('click', handleClick);
		element.addEventListener('keydown', handleKeyDown);

		return () => {
			element.removeEventListener('click', handleClick);
			element.removeEventListener('keydown', handleKeyDown);
			element.removeAttribute('aria-haspopup');
			element.removeAttribute('aria-expanded');
			element.removeAttribute('aria-controls');
			if (addedId) element.removeAttribute('id');
			if (triggerElement === element) triggerElement = undefined;
		};
	};

	const triggerState: MenuTriggerState = {
		attachment: attachTrigger,
		get open() {
			return visible;
		}
	};

	$effect(() => {
		if (disabled && open) open = false;
	});

	$effect(() => {
		const element = triggerElement;
		if (!element) return;

		element.setAttribute('aria-expanded', String(visible));
		if (visible) element.setAttribute('aria-controls', id);
		else element.removeAttribute('aria-controls');
	});

	const placeLayer = floatingLayer(() => ({
		anchor: triggerElement,
		open: visible,
		placement,
		offset,
		// The browser closed it (Escape or a press outside); the layer returns focus when it should.
		onDismiss: (source) => setOpen(false, source, false)
	}));

	// Positions the menu, then moves focus into it once it is shown.
	const layer: Attachment<HTMLElement> = (element) => {
		const cleanup = placeLayer(element);

		$effect(() => {
			untrack(() => {
				controller.active = undefined;
				controller.focusBoundary(pendingFocus);
			});
		});

		return cleanup;
	};

	// Items removed while open: keep focus in the menu, or close it when nothing is left. Focus
	// then returns to the trigger through the layer.
	$effect(() => {
		const items = controller.items;

		if (!visible) return;
		untrack(() => {
			if (controller.active === undefined || items.some((i) => i.value === controller.active)) {
				return;
			}
			if (items.length === 0) open = false;
			else controller.focusBoundary('first');
		});
	});

	$effect(() => () => controller.destroy());
</script>

{@render trigger(triggerState)}

{#if visible}
	<MenuList
		{...menuProps}
		{id}
		{controller}
		entries={items}
		content={item}
		labelledby={triggerElement?.id}
		{layer}
		onrequestclose={() => setOpen(false, 'tab', true)}
	/>
{/if}
