# Menu

<!-- Generated from this package's TypeScript declarations and Storybook stories. Do not edit by hand. -->

The exports documented here come from `@tosic/uikit-svelte/floating`, `@tosic/uikit-svelte/menu`, `@tosic/uikit-svelte`.

## API

### Menu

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

**Example**

```svelte
<Menu {items} onselect={({ item }) => run(item.value)}>
	{#snippet trigger({ attachment })}
		<button type="button" {@attach attachment}>Actions</button>
	{/snippet}
</Menu>
```

**Props:** `MenuProps`

### MenuEntry<Item extends MenuItem = MenuItem>

One entry of `MenuProps.items`: an item, a separator or a group of items.

```ts
type MenuEntry<Item extends MenuItem = MenuItem> = Item | MenuSeparator | MenuGroup<Item>;
```

### MenuItem

One action of a `Menu`. Extra members are kept and reach the `item` snippet and `onselect`.

| Member      | Type                    | Default     | Description                                                                                     |
| ----------- | ----------------------- | ----------- | ----------------------------------------------------------------------------------------------- |
| `value`     | `string`                |             | Identity of the item, passed to `onselect`. Unique within the menu and non-empty.               |
| `label`     | `string`                |             | Visible text of the item, and the text typeahead matches, unless the `item` snippet renders it. |
| `keywords?` | `readonly string[]`     |             | Extra words typeahead matches besides the label.                                                |
| `disabled?` | `boolean`               | `false`     | Makes the item inert: it stays focusable and in the typeahead order, but cannot be selected.    |
| `variant?`  | `'default' \| 'danger'` | `'default'` | Look hint exposed as `data-variant`; a theme styles `danger` as destructive.                    |
| `type?`     | `never`                 |             | Not available: an item is told apart from a group or separator by having no `type`.             |

### MenuSeparator

A line between sections of a `Menu`.

| Member | Type          | Default | Description                     |
| ------ | ------------- | ------- | ------------------------------- |
| `type` | `'separator'` |         | Marks the entry as a separator. |

### MenuGroup<Item extends MenuItem = MenuItem>

A named set of items in a `Menu`.

| Member  | Type              | Default | Description                                                          |
| ------- | ----------------- | ------- | -------------------------------------------------------------------- |
| `type`  | `'group'`         |         | Marks the entry as a group.                                          |
| `label` | `string`          |         | Visible name of the group; it also names the `role="group"` element. |
| `items` | `readonly Item[]` |         | The items of the group.                                              |

### MenuProps<Item extends MenuItem = MenuItem>

Props of `Menu`. `class` and every other attribute go to the `role="menu"` element, which
is rendered in place, right after the trigger, as a native popover in the top layer.

| Member           | Type                                     | Default                 | Description                                                                                                                                    |
| ---------------- | ---------------------------------------- | ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `items`          | `readonly MenuEntry<Item>[]`             |                         | The entries to render: items, separators and groups of items. Items are keyed by `value`.                                                      |
| `item?`          | `Snippet<[Item, MenuItemState]>`         |                         | Renders the content of an item, given the item and its state. It renders inside the item's button, so it must not contain interactive content. |
| `children?`      | `never`                                  |                         | Not available: the data source owns the structure.                                                                                             |
| `trigger`        | `Snippet<[MenuTriggerState]>`            |                         | Renders the button that opens the menu. Attach the `attachment` it receives to that button.                                                    |
| `id?`            | `string`                                 | `a generated unique id` | Id of the `role="menu"` element, for `aria-controls`.                                                                                          |
| `open?`          | `boolean`                                | `false`                 | Bindable disclosure state.                                                                                                                     |
| `disabled?`      | `boolean`                                | `false`                 | Prevents the menu from opening, and closes it if it is open. Does not disable the trigger.                                                     |
| `placement?`     | `FloatingPlacement`                      | `'bottom'`              | Preferred side or corner of the trigger; the menu flips to stay in view.                                                                       |
| `offset?`        | `number`                                 | `8`                     | Distance between trigger and menu, in pixels.                                                                                                  |
| `closeOnSelect?` | `boolean`                                | `true`                  | Closes the menu after an item is selected, unless `preventDefault()` was called.                                                               |
| `onopenchange?`  | `(event: MenuOpenChangeEvent) => void`   |                         | Called when the user opens or closes the menu, not when `open` is changed from outside.                                                        |
| `onselect?`      | `(event: MenuSelectEvent<Item>) => void` |                         | Called when an enabled item is activated, before the menu closes.                                                                              |

Also takes every `HTMLAttributes<HTMLDivElement>` member except `children`, `role`, `onselect`, `id`.

### DataDrivenAuthoring<Source extends object, Templates extends object = object>

Data owns collection structure; optional snippets customize its presentation.

```ts
type DataDrivenAuthoring<Source extends object, Templates extends object = object> = Source &
	Templates & {
		children?: never;
	};
```

### MenuItemState

What the `item` snippet receives about the item it renders.

| Member     | Type      | Default | Description                                                   |
| ---------- | --------- | ------- | ------------------------------------------------------------- |
| `active`   | `boolean` |         | True when this is the collection's active (highlighted) item. |
| `disabled` | `boolean` |         | True when the item cannot be activated or selected.           |

### CollectionItemState

State a collection item snippet receives about the item it renders.

| Member     | Type      | Default | Description                                                   |
| ---------- | --------- | ------- | ------------------------------------------------------------- |
| `active`   | `boolean` |         | True when this is the collection's active (highlighted) item. |
| `disabled` | `boolean` |         | True when the item cannot be activated or selected.           |

### MenuTriggerState

What the `trigger` snippet of a `Menu` receives.

| Member       | Type                      | Default | Description                                                                                                                                                                                                                           |
| ------------ | ------------------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `attachment` | `Attachment<HTMLElement>` |         | Attach it to the button that opens the menu: `<button {@attach attachment}>`. It adds `aria-haspopup`, `aria-expanded` and `aria-controls`, opens the menu on click and on ArrowDown or ArrowUp, and names the menu after the button. |
| `open`       | `boolean`                 |         | True while the menu is open.                                                                                                                                                                                                          |

### FloatingPlacement

A side or a corner placement relative to the anchor.

```ts
type FloatingPlacement = FloatingSide | FloatingCorner;
```

### FloatingSide

Edge of the anchor a layer is placed against.

```ts
type FloatingSide = 'top' | 'right' | 'bottom' | 'left';
```

### FloatingCorner

Diagonal placement: outside the named corner of the anchor, touching neither axis centre.

```ts
type FloatingCorner = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
```

### MenuOpenChangeEvent

Passed to `onopenchange` when the user opens or closes the menu.

| Member          | Type                   | Default | Description                          |
| --------------- | ---------------------- | ------- | ------------------------------------ |
| `open`          | `boolean`              |         | The new state.                       |
| `source`        | `MenuOpenChangeSource` |         | What caused the change.              |
| `currentTarget` | `HTMLElement`          |         | The element the menu is attached to. |

### MenuOpenChangeSource

What caused the menu to open or close.

```ts
type MenuOpenChangeSource = 'trigger' | 'keyboard' | 'select' | 'escape' | 'tab' | 'outside';
```

### MenuSelectEvent<Item extends MenuItem = MenuItem>

Passed to `onselect` when an enabled item is activated.

| Member             | Type                | Default | Description                                                              |
| ------------------ | ------------------- | ------- | ------------------------------------------------------------------------ |
| `item`             | `Item`              |         | The item that was activated.                                             |
| `source`           | `MenuSelectSource`  |         | Whether it was activated with the pointer or the keyboard.               |
| `currentTarget`    | `HTMLButtonElement` |         | The item's button.                                                       |
| `defaultPrevented` | `boolean`           |         | True once `preventDefault()` has been called.                            |
| `preventDefault`   | `() => void`        |         | Keeps the menu open after this selection, whatever `closeOnSelect` says. |

### MenuSelectSource

How an item was activated.

```ts
type MenuSelectSource = 'pointer' | 'keyboard';
```

## Examples

### Default

```svelte
<script module lang="ts">
	import { Menu, type MenuEntry } from '@tosic/uikit-svelte/menu';

	const actions: MenuEntry[] = [
		{ value: 'rename', label: 'Rename' },
		{ value: 'duplicate', label: 'Duplicate', disabled: true },
		{ value: 'archive', label: 'Archive', keywords: ['store'] },
		{ type: 'separator' },
		{ value: 'delete', label: 'Delete', variant: 'danger' }
	];
</script>

<script lang="ts">
	let last = $state('none');
</script>

<Menu items={actions} onselect={({ item }) => (last = item.value)}>
	{#snippet trigger({ attachment })}
		<button type="button" {@attach attachment}>Actions</button>
	{/snippet}
</Menu>
<p>Last action: {last}</p>
```

### Groups

```svelte
<script lang="ts">
	import { Menu, type MenuEntry } from '@tosic/uikit-svelte/menu';

	const grouped: MenuEntry[] = [
		{
			type: 'group',
			label: 'File',
			items: [
				{ value: 'new', label: 'New file' },
				{ value: 'open', label: 'Open…' }
			]
		},
		{ type: 'separator' },
		{
			type: 'group',
			label: 'Edit',
			items: [
				{ value: 'undo', label: 'Undo' },
				{ value: 'redo', label: 'Redo' }
			]
		}
	];
</script>

<Menu items={grouped}>
	{#snippet trigger({ attachment })}
		<button type="button" {@attach attachment}>Document</button>
	{/snippet}
</Menu>
```

### Custom item

```svelte
<script lang="ts">
	import { Menu } from '@tosic/uikit-svelte/menu';

	const shortcuts = [
		{ value: 'copy', label: 'Copy', shortcut: 'Ctrl+C' },
		{ value: 'paste', label: 'Paste', shortcut: 'Ctrl+V' }
	];
</script>

<Menu items={shortcuts}>
	{#snippet trigger({ attachment })}
		<button type="button" {@attach attachment}>Edit</button>
	{/snippet}
	{#snippet item(entry)}
		<span>{entry.label}</span>
		<kbd>{entry.shortcut}</kbd>
	{/snippet}
</Menu>
```

### Stay open

```svelte
<script lang="ts">
	import { Menu, type MenuEntry } from '@tosic/uikit-svelte/menu';

	const actions: MenuEntry[] = [
		{ value: 'rename', label: 'Rename' },
		{ value: 'duplicate', label: 'Duplicate', disabled: true },
		{ value: 'archive', label: 'Archive', keywords: ['store'] },
		{ type: 'separator' },
		{ value: 'delete', label: 'Delete', variant: 'danger' }
	];
</script>

<Menu items={actions} closeOnSelect={false}>
	{#snippet trigger({ attachment })}
		<button type="button" {@attach attachment}>Actions</button>
	{/snippet}
</Menu>
```

### Bound

```svelte
<script module lang="ts">
	import { Menu, type MenuEntry } from '@tosic/uikit-svelte/menu';

	const actions: MenuEntry[] = [
		{ value: 'rename', label: 'Rename' },
		{ value: 'duplicate', label: 'Duplicate', disabled: true },
		{ value: 'archive', label: 'Archive', keywords: ['store'] },
		{ type: 'separator' },
		{ value: 'delete', label: 'Delete', variant: 'danger' }
	];
</script>

<script lang="ts">
	let open = $state(false);
</script>

<Menu items={actions} bind:open>
	{#snippet trigger({ attachment })}
		<button type="button" {@attach attachment}>Actions</button>
	{/snippet}
</Menu>
<p>The menu is {open ? 'open' : 'closed'}.</p>
```

### Disabled

```svelte
<script lang="ts">
	import { Menu, type MenuEntry } from '@tosic/uikit-svelte/menu';

	const actions: MenuEntry[] = [
		{ value: 'rename', label: 'Rename' },
		{ value: 'duplicate', label: 'Duplicate', disabled: true },
		{ value: 'archive', label: 'Archive', keywords: ['store'] },
		{ type: 'separator' },
		{ value: 'delete', label: 'Delete', variant: 'danger' }
	];
</script>

<Menu items={actions} disabled>
	{#snippet trigger({ attachment })}
		<button type="button" {@attach attachment}>Actions</button>
	{/snippet}
</Menu>
```
