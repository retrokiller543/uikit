# Tabs

<!-- Generated from this package's TypeScript declarations and Storybook stories. Do not edit by hand. -->

The exports documented here come from `@tosic/uikit-svelte/tabs`, `@tosic/uikit-svelte`.

## API

### Tabs

A tab set rendered from `items`: a `role="tablist"` of `role="tab"` buttons, one per item, and a
`role="tabpanel"` for each, linked both ways by `aria-controls` and `aria-labelledby`. The
required `panel` snippet renders a panel's content and the optional `label` snippet a tab's; both
receive the item and its state. Name the list through the required `listProps`, with
`aria-label` or `aria-labelledby`. Item ids must be non-empty and unique; Tabs throws otherwise.

Bind `value` to observe or drive the selected id, or set `defaultValue`; the two are mutually
exclusive. Tabs always selects an enabled item while there is one: a `value` that names no
enabled item gives way to the first one at first, and later, when the selected item is removed or
disabled, to the first enabled item from its index on, or else the nearest before it. The
selection is resolved while rendering, so the server renders the right tab and panel. `onchange`
receives the new and previous id and item, the tab, and whether a press, a key or plain focus
selected it.

Only the selected tab is in the tab order. The arrow keys of the `orientation` move focus among
the enabled tabs and wrap; in a horizontal right-to-left list ArrowLeft moves forward. Home and
End go to the first and last enabled tab. With `activation="automatic"` focus selects the tab;
with `"manual"` Enter, Space or a click does. Disabled tabs are skipped.

`panelMount` decides which panels are in the DOM: `always` all of them, the inactive ones
`hidden`; `lazy` each from its first selection on, so its state survives; `active` only the
selected one. `placement="end"` puts the list after the panels. `tabSizing="equal"` shares the
list's length out evenly, and the list scrolls along its axis when the tabs do not fit. The
`actions` snippet renders controls, such as an add button, beside the list in a generated bar,
outside the tablist and its arrow keys. `indicator` adds an `aria-hidden` element inside the list
that follows the selected tab through resizing and scrolling.

The consumer's `class` and every other attribute go to the root. The component ships structural
CSS only: the layout along the axis, the list's scrolling, equal sizing and the indicator's
position. A theme styles `[data-ui-tabs]` with `data-orientation`, `data-placement`,
`data-variant`, `data-size` and `data-sizing` (the list carries them too), its `bar`, `list`,
`tab`, `tab-label`, `actions` and `panel` parts, `data-selected` and `data-disabled` on each tab,
and `[data-ui-tabs-indicator]`, whose offset and size are `--ui-tabs-indicator-x`, `-y`, `-width`
and `-height`. Its transition should stop while it carries `data-snap`.

**Example**

```svelte
<script lang="ts">
	import { Tabs } from '@tosic/uikit-svelte/tabs';

	const sections = [
		{ id: 'profile', label: 'Profile', text: 'Your name and photo.' },
		{ id: 'billing', label: 'Billing', text: 'Plans and invoices.' }
	];
	let value = $state('profile');
</script>

<Tabs items={sections} listProps={{ 'aria-label': 'Account' }} bind:value indicator>
	{#snippet panel(section)}<p>{section.text}</p>{/snippet}
</Tabs>
```

**Props:** `TabsProps`

### TabsProps<Item extends TabsItem = TabsItem>

Props of `Tabs`: `items` is the data, `listProps` names the tab list, `panel` renders
each panel, and `value` is bound or `defaultValue` set, not both. `class` and every other
attribute go to the root element.

```ts
type TabsProps<Item extends TabsItem = TabsItem> =
	TabsControlledProps<Item> | TabsDefaultProps<Item>;
```

### TabsItem

One tab and its panel. Extra members are kept and reach the snippets and `onchange`.

| Member      | Type      | Default | Description                                                                                           |
| ----------- | --------- | ------- | ----------------------------------------------------------------------------------------------------- |
| `id`        | `string`  |         | Identity of the tab: the selection holds it and the element ids derive from it. Non-empty and unique. |
| `label`     | `string`  |         | Visible text of the tab, unless the `label` snippet renders it.                                       |
| `disabled?` | `boolean` | `false` | Takes the tab out of focus and selection.                                                             |

### TabsControlledProps<Item extends TabsItem = TabsItem>

`Tabs` props with a bindable `value`.

| Member          | Type                                              | Default        | Description                                                                                                                                                                         |
| --------------- | ------------------------------------------------- | -------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `items`         | `readonly Item[]`                                 |                | The tabs, in order. Each id must be non-empty and unique; Tabs throws otherwise.                                                                                                    |
| `listProps`     | `TabsListProps`                                   |                | Attributes of the `role="tablist"` element, with its required accessible name.                                                                                                      |
| `panel`         | `Snippet<[Item, TabsItemState]>`                  |                | Renders the content of an item's panel.                                                                                                                                             |
| `label?`        | `Snippet<[Item, TabsItemState]>`                  |                | Renders a tab's content in place of `item.label`. It renders inside the tab's button, so it must not contain interactive content.                                                   |
| `actions?`      | `Snippet<[TabsActionsState<Item>]>`               |                | Renders controls beside the tab list, such as an add button. Tabs wraps the list and them in a bar, so they stay out of the tablist and its arrow keys.                             |
| `children?`     | `never`                                           |                | Not available: the data source owns the structure.                                                                                                                                  |
| `orientation?`  | `TabsOrientation`                                 | `'horizontal'` | Axis of the tab list, exposed as `aria-orientation` and `data-orientation`.                                                                                                         |
| `placement?`    | `TabsPlacement`                                   | `'start'`      | Puts the tab list before or after the panels, exposed as `data-placement`.                                                                                                          |
| `activation?`   | `TabsActivation`                                  | `'automatic'`  | Whether focus alone selects a tab.                                                                                                                                                  |
| `panelMount?`   | `TabsPanelMount`                                  | `'always'`     | Which panels are in the DOM.                                                                                                                                                        |
| `tabSizing?`    | `TabsSizing`                                      | `'content'`    | How the tabs share the list's length, exposed as `data-sizing`.                                                                                                                     |
| `variant?`      | `'line' \| 'pill'`                                | `'line'`       | Look hint exposed as `data-variant`.                                                                                                                                                |
| `size?`         | `'small' \| 'medium' \| 'large'`                  | `'medium'`     | Density hint exposed as `data-size`.                                                                                                                                                |
| `indicator?`    | `boolean`                                         | `false`        | Adds an `aria-hidden` indicator inside the list that follows the selected tab. Tabs writes its offset and size as `--ui-tabs-indicator-x`, `-y`, `-width` and `-height`.            |
| `onchange?`     | `(event: TabsChangeEvent<NoInfer<Item>>) => void` |                | Called when the user selects another tab, not when `value` is changed from outside.                                                                                                 |
| `value?`        | `NoInfer<Item['id']>`                             |                | Bindable id of the selected item. Tabs replaces an id that names no enabled item: with the first enabled item at first, and later with the enabled item nearest the last selection. |
| `defaultValue?` | `never`                                           |                | Not available when `value` is bound.                                                                                                                                                |

Also takes every member of `TabsBaseProps<Item>`.

### TabsSource<Item extends TabsItem>

The data a `Tabs` renders.

| Member      | Type                             | Default | Description                                                                      |
| ----------- | -------------------------------- | ------- | -------------------------------------------------------------------------------- |
| `items`     | `readonly Item[]`                |         | The tabs, in order. Each id must be non-empty and unique; Tabs throws otherwise. |
| `listProps` | `TabsListProps`                  |         | Attributes of the `role="tablist"` element, with its required accessible name.   |
| `panel`     | `Snippet<[Item, TabsItemState]>` |         | Renders the content of an item's panel.                                          |

### TabsListProps

Attributes of the `role="tablist"` element. It needs exactly one accessible name, `aria-label`
or `aria-labelledby`.

Also takes every `HTMLAttributes<HTMLDivElement>` member except `children`, `role`, `aria-orientation`, `aria-label`, `aria-labelledby`.

Takes exactly one alternative of `AccessibleName`.

### AccessibleName

Exactly one way to name an element: a literal label or a reference to visible text. Giving both,
or neither, is a type error.

Exactly one of these alternatives applies.

**Alternative 1**

| Member             | Type     | Default | Description                                |
| ------------------ | -------- | ------- | ------------------------------------------ |
| `aria-label`       | `string` |         | Accessible name announced for the element. |
| `aria-labelledby?` | `never`  |         | Not allowed together with `aria-label`.    |

**Alternative 2**

| Member            | Type     | Default | Description                                          |
| ----------------- | -------- | ------- | ---------------------------------------------------- |
| `aria-label?`     | `never`  |         | Not allowed together with `aria-labelledby`.         |
| `aria-labelledby` | `string` |         | ID reference to visible text that names the element. |

### TabsItemState

What the `label` and `panel` snippets receive about the item they render.

| Member     | Type      | Default | Description                                          |
| ---------- | --------- | ------- | ---------------------------------------------------- |
| `disabled` | `boolean` |         | True when the item cannot be activated or selected.  |
| `selected` | `boolean` |         | True when the item is part of the current selection. |
| `index`    | `number`  |         | Position of the item in `items`.                     |
| `count`    | `number`  |         | Number of items.                                     |

### SelectableItemState

State for items of a selectable collection: the collection state plus whether the item is selected.

| Member     | Type      | Default | Description                                                   |
| ---------- | --------- | ------- | ------------------------------------------------------------- |
| `active`   | `boolean` |         | True when this is the collection's active (highlighted) item. |
| `disabled` | `boolean` |         | True when the item cannot be activated or selected.           |
| `selected` | `boolean` |         | True when the item is part of the current selection.          |

### CollectionItemState

State a collection item snippet receives about the item it renders.

| Member     | Type      | Default | Description                                                   |
| ---------- | --------- | ------- | ------------------------------------------------------------- |
| `active`   | `boolean` |         | True when this is the collection's active (highlighted) item. |
| `disabled` | `boolean` |         | True when the item cannot be activated or selected.           |

### TabsTemplates<Item extends TabsItem>

How a `Tabs` lets a consumer customize its presentation.

| Member     | Type                                | Default | Description                                                                                                                                             |
| ---------- | ----------------------------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `label?`   | `Snippet<[Item, TabsItemState]>`    |         | Renders a tab's content in place of `item.label`. It renders inside the tab's button, so it must not contain interactive content.                       |
| `actions?` | `Snippet<[TabsActionsState<Item>]>` |         | Renders controls beside the tab list, such as an add button. Tabs wraps the list and them in a bar, so they stay out of the tablist and its arrow keys. |

### TabsActionsState<Item extends TabsItem = TabsItem>

What the `actions` snippet receives.

| Member         | Type                      | Default | Description                                                       |
| -------------- | ------------------------- | ------- | ----------------------------------------------------------------- |
| `items`        | `readonly Item[]`         |         | The items, in order.                                              |
| `value`        | `Item['id'] \| undefined` |         | Id of the selected item; `undefined` when no tab can be selected. |
| `selectedItem` | `Item \| undefined`       |         | The selected item.                                                |

### TabsChangeEvent<Item extends TabsItem = TabsItem>

Passed to `onchange` when the user selects another tab.

| Member          | Type                      | Default | Description                             |
| --------------- | ------------------------- | ------- | --------------------------------------- |
| `value`         | `Item['id']`              |         | Id of the newly selected item.          |
| `previousValue` | `Item['id'] \| undefined` |         | Id of the item selected before, if any. |
| `item`          | `Item`                    |         | The newly selected item.                |
| `previousItem`  | `Item \| undefined`       |         | The item selected before, if any.       |
| `source`        | `TabsChangeSource`        |         | What selected the tab.                  |
| `tab`           | `HTMLButtonElement`       |         | The selected `role="tab"` button.       |

### TabsChangeSource

What selected a tab: a press, a key, or focus that came from elsewhere, such as a script.

```ts
type TabsChangeSource = 'pointer' | 'keyboard' | 'focus';
```

### TabsBaseProps<Item extends TabsItem>

Props every `Tabs` takes, however its selection is held.

| Member         | Type                                              | Default        | Description                                                                                                                                                              |
| -------------- | ------------------------------------------------- | -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `items`        | `readonly Item[]`                                 |                | The tabs, in order. Each id must be non-empty and unique; Tabs throws otherwise.                                                                                         |
| `listProps`    | `TabsListProps`                                   |                | Attributes of the `role="tablist"` element, with its required accessible name.                                                                                           |
| `panel`        | `Snippet<[Item, TabsItemState]>`                  |                | Renders the content of an item's panel.                                                                                                                                  |
| `label?`       | `Snippet<[Item, TabsItemState]>`                  |                | Renders a tab's content in place of `item.label`. It renders inside the tab's button, so it must not contain interactive content.                                        |
| `actions?`     | `Snippet<[TabsActionsState<Item>]>`               |                | Renders controls beside the tab list, such as an add button. Tabs wraps the list and them in a bar, so they stay out of the tablist and its arrow keys.                  |
| `children?`    | `never`                                           |                | Not available: the data source owns the structure.                                                                                                                       |
| `orientation?` | `TabsOrientation`                                 | `'horizontal'` | Axis of the tab list, exposed as `aria-orientation` and `data-orientation`.                                                                                              |
| `placement?`   | `TabsPlacement`                                   | `'start'`      | Puts the tab list before or after the panels, exposed as `data-placement`.                                                                                               |
| `activation?`  | `TabsActivation`                                  | `'automatic'`  | Whether focus alone selects a tab.                                                                                                                                       |
| `panelMount?`  | `TabsPanelMount`                                  | `'always'`     | Which panels are in the DOM.                                                                                                                                             |
| `tabSizing?`   | `TabsSizing`                                      | `'content'`    | How the tabs share the list's length, exposed as `data-sizing`.                                                                                                          |
| `variant?`     | `'line' \| 'pill'`                                | `'line'`       | Look hint exposed as `data-variant`.                                                                                                                                     |
| `size?`        | `'small' \| 'medium' \| 'large'`                  | `'medium'`     | Density hint exposed as `data-size`.                                                                                                                                     |
| `indicator?`   | `boolean`                                         | `false`        | Adds an `aria-hidden` indicator inside the list that follows the selected tab. Tabs writes its offset and size as `--ui-tabs-indicator-x`, `-y`, `-width` and `-height`. |
| `onchange?`    | `(event: TabsChangeEvent<NoInfer<Item>>) => void` |                | Called when the user selects another tab, not when `value` is changed from outside.                                                                                      |

Also takes every `HTMLAttributes<HTMLDivElement>` member except `children`, `onchange`.

### DataDrivenAuthoring<Source extends object, Templates extends object = object>

Data owns collection structure; optional snippets customize its presentation.

```ts
type DataDrivenAuthoring<Source extends object, Templates extends object = object> = Source &
	Templates & {
		children?: never;
	};
```

### TabsOrientation

The axis the tabs line up on; it decides which arrow keys move between them.

```ts
type TabsOrientation = 'horizontal' | 'vertical';
```

### TabsPlacement

Whether the tab list comes before the panels (`start`) or after them (`end`).

```ts
type TabsPlacement = 'start' | 'end';
```

### TabsActivation

`automatic` selects a tab when it gets focus; `manual` waits for Enter, Space or a click.

```ts
type TabsActivation = 'automatic' | 'manual';
```

### TabsPanelMount

Which panels are in the DOM: `always` all of them, the inactive ones hidden; `lazy` each panel
from its first selection on; `active` only the selected one.

```ts
type TabsPanelMount = 'always' | 'lazy' | 'active';
```

### TabsSizing

`content` sizes each tab to its label; `equal` shares the list's length out evenly.

```ts
type TabsSizing = 'content' | 'equal';
```

### TabsDefaultProps<Item extends TabsItem = TabsItem>

`Tabs` props with an initial `defaultValue`.

| Member          | Type                                              | Default                  | Description                                                                                                                                                              |
| --------------- | ------------------------------------------------- | ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `items`         | `readonly Item[]`                                 |                          | The tabs, in order. Each id must be non-empty and unique; Tabs throws otherwise.                                                                                         |
| `listProps`     | `TabsListProps`                                   |                          | Attributes of the `role="tablist"` element, with its required accessible name.                                                                                           |
| `panel`         | `Snippet<[Item, TabsItemState]>`                  |                          | Renders the content of an item's panel.                                                                                                                                  |
| `label?`        | `Snippet<[Item, TabsItemState]>`                  |                          | Renders a tab's content in place of `item.label`. It renders inside the tab's button, so it must not contain interactive content.                                        |
| `actions?`      | `Snippet<[TabsActionsState<Item>]>`               |                          | Renders controls beside the tab list, such as an add button. Tabs wraps the list and them in a bar, so they stay out of the tablist and its arrow keys.                  |
| `children?`     | `never`                                           |                          | Not available: the data source owns the structure.                                                                                                                       |
| `orientation?`  | `TabsOrientation`                                 | `'horizontal'`           | Axis of the tab list, exposed as `aria-orientation` and `data-orientation`.                                                                                              |
| `placement?`    | `TabsPlacement`                                   | `'start'`                | Puts the tab list before or after the panels, exposed as `data-placement`.                                                                                               |
| `activation?`   | `TabsActivation`                                  | `'automatic'`            | Whether focus alone selects a tab.                                                                                                                                       |
| `panelMount?`   | `TabsPanelMount`                                  | `'always'`               | Which panels are in the DOM.                                                                                                                                             |
| `tabSizing?`    | `TabsSizing`                                      | `'content'`              | How the tabs share the list's length, exposed as `data-sizing`.                                                                                                          |
| `variant?`      | `'line' \| 'pill'`                                | `'line'`                 | Look hint exposed as `data-variant`.                                                                                                                                     |
| `size?`         | `'small' \| 'medium' \| 'large'`                  | `'medium'`               | Density hint exposed as `data-size`.                                                                                                                                     |
| `indicator?`    | `boolean`                                         | `false`                  | Adds an `aria-hidden` indicator inside the list that follows the selected tab. Tabs writes its offset and size as `--ui-tabs-indicator-x`, `-y`, `-width` and `-height`. |
| `onchange?`     | `(event: TabsChangeEvent<NoInfer<Item>>) => void` |                          | Called when the user selects another tab, not when `value` is changed from outside.                                                                                      |
| `value?`        | `never`                                           |                          | Not available when `defaultValue` sets the initial selection.                                                                                                            |
| `defaultValue?` | `NoInfer<Item['id']>`                             | `the first enabled item` | Id of the item selected first.                                                                                                                                           |

Also takes every member of `TabsBaseProps<Item>`.

## Examples

### Default

```svelte
<script module lang="ts">
	import { Tabs } from '@tosic/uikit-svelte/tabs';

	const sections = [
		{ id: 'overview', label: 'Overview', text: 'Balances and recent movements.' },
		{ id: 'activity', label: 'Activity', text: 'Every transaction of the last 30 days.' },
		{ id: 'archive', label: 'Archive', text: 'Closed statements.', disabled: true },
		{ id: 'settings', label: 'Settings', text: 'Notifications and limits.' }
	];
</script>

<script lang="ts">
	let value = $state('activity');
</script>

<div class="frame">
	<Tabs items={sections} listProps={{ 'aria-label': 'Account' }} bind:value indicator>
		{#snippet panel(section)}<p>{section.text}</p>{/snippet}
	</Tabs>
	<p>value: {value}</p>
</div>
```

### Pill

```svelte
<script lang="ts">
	import { Tabs } from '@tosic/uikit-svelte/tabs';

	const sections = [
		{ id: 'overview', label: 'Overview', text: 'Balances and recent movements.' },
		{ id: 'activity', label: 'Activity', text: 'Every transaction of the last 30 days.' },
		{ id: 'archive', label: 'Archive', text: 'Closed statements.', disabled: true },
		{ id: 'settings', label: 'Settings', text: 'Notifications and limits.' }
	];
</script>

<div class="frame">
	<Tabs
		items={sections}
		listProps={{ 'aria-label': 'Account' }}
		variant="pill"
		size="small"
		indicator
	>
		{#snippet panel(section)}<p>{section.text}</p>{/snippet}
	</Tabs>
</div>
```

### Label snippet, no indicator

```svelte
<script lang="ts">
	import { Tabs } from '@tosic/uikit-svelte/tabs';

	const documents = [
		{ id: 'readme', label: 'README.md', text: 'Project overview.', unsaved: false },
		{ id: 'main', label: 'main.ts', text: 'Application entry point.', unsaved: true },
		{ id: 'styles', label: 'styles.css', text: 'Global styles.', unsaved: false }
	];
</script>

<div class="frame">
	<Tabs items={documents} listProps={{ 'aria-label': 'Open documents' }}>
		{#snippet label(document, state)}
			{document.label}
			{#if document.unsaved}<span aria-hidden="true">●</span>{/if}
			<small aria-hidden="true">{state.index + 1}/{state.count}</small>
		{/snippet}
		{#snippet panel(document)}<p>{document.text}</p>{/snippet}
	</Tabs>
</div>
```

### Vertical

```svelte
<script lang="ts">
	import { Tabs } from '@tosic/uikit-svelte/tabs';

	const sections = [
		{ id: 'overview', label: 'Overview', text: 'Balances and recent movements.' },
		{ id: 'activity', label: 'Activity', text: 'Every transaction of the last 30 days.' },
		{ id: 'archive', label: 'Archive', text: 'Closed statements.', disabled: true },
		{ id: 'settings', label: 'Settings', text: 'Notifications and limits.' }
	];
</script>

<div class="frame">
	<Tabs items={sections} listProps={{ 'aria-label': 'Account' }} orientation="vertical" indicator>
		{#snippet panel(section)}<p>{section.text}</p>{/snippet}
	</Tabs>
</div>
```

### Placement end

```svelte
<script lang="ts">
	import { Tabs } from '@tosic/uikit-svelte/tabs';

	const sections = [
		{ id: 'overview', label: 'Overview', text: 'Balances and recent movements.' },
		{ id: 'activity', label: 'Activity', text: 'Every transaction of the last 30 days.' },
		{ id: 'archive', label: 'Archive', text: 'Closed statements.', disabled: true },
		{ id: 'settings', label: 'Settings', text: 'Notifications and limits.' }
	];
</script>

<div class="frame">
	<Tabs items={sections} listProps={{ 'aria-label': 'Account' }} placement="end" indicator>
		{#snippet panel(section)}<p>{section.text}</p>{/snippet}
	</Tabs>
</div>
```

### Manual activation

```svelte
<script module lang="ts">
	import { Tabs } from '@tosic/uikit-svelte/tabs';

	const sections = [
		{ id: 'overview', label: 'Overview', text: 'Balances and recent movements.' },
		{ id: 'activity', label: 'Activity', text: 'Every transaction of the last 30 days.' },
		{ id: 'archive', label: 'Archive', text: 'Closed statements.', disabled: true },
		{ id: 'settings', label: 'Settings', text: 'Notifications and limits.' }
	];
</script>

<script lang="ts">
	let events = $state<string[]>([]);
</script>

<div class="frame">
	<Tabs
		items={sections}
		listProps={{ 'aria-label': 'Account' }}
		activation="manual"
		indicator
		onchange={({ item, source }) => (events = [`${source}: ${item.label}`, ...events])}
	>
		{#snippet panel(section)}<p>{section.text}</p>{/snippet}
	</Tabs>
	<p>Arrow keys move focus; Enter or Space selects.</p>
	<ul>
		{#each events as event, index (index)}<li>{event}</li>{/each}
	</ul>
</div>
```

### Panel mounting

```svelte
<script lang="ts">
	import { Tabs } from '@tosic/uikit-svelte/tabs';

	const sections = [
		{ id: 'overview', label: 'Overview', text: 'Balances and recent movements.' },
		{ id: 'activity', label: 'Activity', text: 'Every transaction of the last 30 days.' },
		{ id: 'archive', label: 'Archive', text: 'Closed statements.', disabled: true },
		{ id: 'settings', label: 'Settings', text: 'Notifications and limits.' }
	];
	const mounts = ['always', 'lazy', 'active'] as const;
</script>

<div class="column">
	{#each mounts as mount (mount)}
		<div class="frame">
			<h3>panelMount="{mount}"</h3>
			<Tabs
				items={sections}
				listProps={{ 'aria-label': `Panels mounted ${mount}` }}
				panelMount={mount}
				indicator
			>
				{#snippet panel(section)}
					<label>
						{section.label} notes
						<input placeholder="Type, switch tabs, come back" />
					</label>
				{/snippet}
			</Tabs>
		</div>
	{/each}
</div>
```

### Equal sizing

```svelte
<script lang="ts">
	import { Tabs } from '@tosic/uikit-svelte/tabs';

	const sections = [
		{ id: 'overview', label: 'Overview', text: 'Balances and recent movements.' },
		{ id: 'activity', label: 'Activity', text: 'Every transaction of the last 30 days.' },
		{ id: 'archive', label: 'Archive', text: 'Closed statements.', disabled: true },
		{ id: 'settings', label: 'Settings', text: 'Notifications and limits.' }
	];
</script>

<div class="column">
	<div class="frame">
		<Tabs items={sections} listProps={{ 'aria-label': 'Equal' }} tabSizing="equal" indicator>
			{#snippet panel(section)}<p>{section.text}</p>{/snippet}
		</Tabs>
	</div>
	<div class="narrow">
		<Tabs items={sections} listProps={{ 'aria-label': 'Scrolling' }} tabSizing="equal" indicator>
			{#snippet panel(section)}<p>The list scrolls when its tabs do not fit.</p>{/snippet}
		</Tabs>
	</div>
</div>
```

### Actions

```svelte
<script lang="ts">
	import { Tabs } from '@tosic/uikit-svelte/tabs';

	const documents = [
		{ id: 'readme', label: 'README.md', text: 'Project overview.', unsaved: false },
		{ id: 'main', label: 'main.ts', text: 'Application entry point.', unsaved: true },
		{ id: 'styles', label: 'styles.css', text: 'Global styles.', unsaved: false }
	];
</script>

<div class="frame">
	<Tabs items={documents} listProps={{ 'aria-label': 'Open documents' }} indicator>
		{#snippet panel(document)}<p>{document.text}</p>{/snippet}
		{#snippet actions({ items, selectedItem })}
			<button type="button" aria-label="New document">+</button>
			<small>{items.length} open, {selectedItem?.label}</small>
		{/snippet}
	</Tabs>
</div>
```

### Right to left

```svelte
<script lang="ts">
	import { Tabs } from '@tosic/uikit-svelte/tabs';

	const sections = [
		{ id: 'overview', label: 'Overview', text: 'Balances and recent movements.' },
		{ id: 'activity', label: 'Activity', text: 'Every transaction of the last 30 days.' },
		{ id: 'archive', label: 'Archive', text: 'Closed statements.', disabled: true },
		{ id: 'settings', label: 'Settings', text: 'Notifications and limits.' }
	];
</script>

<div class="frame" dir="rtl">
	<Tabs items={sections} listProps={{ 'aria-label': 'Account' }} indicator>
		{#snippet panel(section)}<p>{section.text}</p>{/snippet}
	</Tabs>
</div>
```
