# CommandPalette

<!-- Generated from this package's TypeScript declarations and Storybook stories. Do not edit by hand. -->

The exports documented here come from `@tosic/uikit-svelte/attachments`, `@tosic/uikit-svelte/command-palette`, `@tosic/uikit-svelte/dialog`, `@tosic/uikit-svelte`.

## API

### CommandPalette

A searchable list of commands in a modal dialog, rendered from `items`: the native `<dialog>` of
the kit's Dialog holding a search field (`role="combobox"`) and a `role="listbox"` of options.
Bind `open` to show it and `query` to read or set the search text, which is kept when the palette
closes. Item ids must be non-empty and unique; CommandPalette throws otherwise. Option ids derive
from position, never from an item's id.

Commands are filtered by a case-insensitive substring match on the label and the `keywords`; a
`filter(items, query)` prop replaces it and returns the commands to keep (they stay in the order
of `items`). Commands with a `group` are listed under that group's heading, in order of first
appearance, after the commands without one. The first enabled match is active when the palette
opens and whenever the query changes, so Enter runs it. Arrow keys move and wrap over the enabled
commands, Home and End go to the ends, Enter runs the active command, and Escape closes and returns
focus to where it was. Keys do nothing during IME composition. A disabled command is listed and
announced but never active or run. Moving the pointer over a command makes it active, and the
active command scrolls into view.

`onselect` receives `{ item, source, preventDefault }`, where `source` is `'keyboard'` or
`'pointer'`. The palette closes after it returns unless it called `preventDefault()`. What the
handler throws is not caught. The `item` snippet renders a command's content in place of its
label and shortcut and receives the item and `{ active, disabled }`; `empty` replaces the text
shown when nothing matches. While `loading` is true the loading text replaces the commands. The
empty and loading texts are announced politely. Every text comes from `labels`, in English by
default.

There is no shortcut prop: open the palette with the `shortcut` attachment, as in the example
(`mod` is Cmd on Apple platforms and Ctrl elsewhere). The `<dialog>` takes the consumer's `class`
and every other native attribute. Structural CSS hides the title, lets the list scroll inside the
body, and outlines the active option until a theme replaces it; a theme styles
`[data-ui-command-palette]` and its parts.

**Example**

```svelte
<script lang="ts">
	import { shortcut } from '@tosic/uikit-svelte/attachments';
	import { CommandPalette } from '@tosic/uikit-svelte/command-palette';

	let open = $state(false);

	function run(id: string): void {
		console.log(id);
	}
</script>

<button
	type="button"
	onclick={() => (open = true)}
	{@attach shortcut('mod+k', () => (open = true), { scope: 'document', allowInEditable: true })}
>
	Commands
</button>

<CommandPalette
	bind:open
	items={[
		{ id: 'new', label: 'New transaction', shortcut: 'N' },
		{ id: 'settings', label: 'Open settings', group: 'Go to', keywords: ['preferences'] }
	]}
	onselect={({ item }) => run(item.id)}
/>
```

**Props:** `CommandPaletteProps`

### shortcut

Runs `handler` when the key combination is pressed.

`keys` is a `+`-separated combination such as `'mod+k'` or `'shift+?'`. Modifiers are `alt`,
`ctrl`, `meta` and `shift` (aliases `option`, `control`, `cmd`, `command`), plus `mod`, which
means Cmd on Apple platforms and Ctrl elsewhere. Exactly one non-modifier key is required, matched
case-insensitively against `event.key` (aliases: `esc`, `space`, `return`). Modifiers must match
exactly, so `'k'` does not fire for Ctrl+K. Events already default-prevented are ignored. The
combination is parsed immediately and throws on an invalid string.

```ts
function shortcut(
	keys: string,
	handler: (event: KeyboardEvent) => void,
	options?: ShortcutOptions
): Attachment<HTMLElement>;
```

**Parameters**

- `keys` Key combination, e.g. `'mod+shift+p'`.

- `handler` Called with the `keydown` event.

**Example**

```svelte
<div {@attach shortcut('mod+k', openPalette, { scope: 'document' })} />
```

### ShortcutOptions

Options for `shortcut`.

| Option             | Type            | Default          | Description                                                                      |
| ------------------ | --------------- | ---------------- | -------------------------------------------------------------------------------- |
| `scope?`           | `ShortcutScope` | `'focus-within'` | Listens on the attached subtree or the owning document.                          |
| `allowInEditable?` | `boolean`       | `false`          | Allows shortcuts originating in inputs, textareas, selects, or editable content. |
| `repeat?`          | `boolean`       | `false`          | Allows repeated keydown events while the key is held.                            |
| `preventDefault?`  | `boolean`       | `true`           | Prevents the matched browser action.                                             |
| `stopPropagation?` | `boolean`       | `false`          | Stops the matched event from propagating further.                                |
| `capture?`         | `boolean`       | `false`          | Listens in the capture phase instead of the bubble phase.                        |
| `disabled?`        | `boolean`       | `false`          | Skips the attachment when true. Read when the element mounts.                    |

### ShortcutScope

Where a shortcut listens. `'focus-within'` only sees key presses while focus is inside the
attached element; `'document'` listens on the whole owning document.

```ts
type ShortcutScope = 'focus-within' | 'document';
```

### Attachment<T extends EventTarget = Element>

A function run when an element mounts, returning an optional cleanup run when it unmounts.

Structurally identical to Svelte's `Attachment`, so every core attachment can be used with
`{@attach}` directly and called by hand from plain DOM code such as an Astro controller.

```ts
type Attachment<T extends EventTarget = Element> = (element: T) => void | (() => void);
```

### CommandPaletteProps<Item extends CommandPaletteItem = CommandPaletteItem>

Props of `CommandPalette`: `items` is the data. `class` and every other native dialog
attribute go to the `<dialog>` element.

| Member            | Type                                                         | Default | Description                                                                                                                                                                                                                                                                                                                   |
| ----------------- | ------------------------------------------------------------ | ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `id?`             | `string`                                                     |         | The dialog's id. Generated when omitted; related ids derive from it.                                                                                                                                                                                                                                                          |
| `onclose?`        | `(event: DialogCloseEvent) => void`                          |         | Called once after the dialog closed.                                                                                                                                                                                                                                                                                          |
| `open?`           | `boolean`                                                    | `false` | Bindable open state. Set it to open or close the dialog from outside.                                                                                                                                                                                                                                                         |
| `closeOnEscape?`  | `boolean`                                                    | `true`  | Lets Escape close the dialog. When false, Escape is ignored.                                                                                                                                                                                                                                                                  |
| `restoreFocus?`   | `boolean`                                                    | `true`  | Returns focus on close: to the trigger when one opened the dialog, otherwise to the element that had focus before opening. Focus an `onclose` handler sets is overwritten a tick later. When false, focus is left to the browser, which returns it to the element focused before opening; use `onclose` to move it elsewhere. |
| `preventScroll?`  | `boolean`                                                    | `true`  | Locks document scrolling while open; nested dialogs share one lock.                                                                                                                                                                                                                                                           |
| `onopenchange?`   | `(event: DialogOpenChangeEvent) => void`                     |         | Called after the dialog opened, or closed through a source the component saw.                                                                                                                                                                                                                                                 |
| `onrequestclose?` | `(event: DialogCloseRequestEvent) => void`                   |         | Called before an Escape, outside or `requestClose` close; `preventDefault()` keeps it open.                                                                                                                                                                                                                                   |
| `items`           | `readonly Item[]`                                            |         | The commands. Each id must be non-empty and unique.                                                                                                                                                                                                                                                                           |
| `item?`           | `Snippet<[Item, CommandPaletteItemState]>`                   |         | Renders a command's content inside its option in place of the label and shortcut.                                                                                                                                                                                                                                             |
| `empty?`          | `Snippet`                                                    |         | Renders in place of the `labels.empty` text when no command matches.                                                                                                                                                                                                                                                          |
| `children?`       | `never`                                                      |         | Not available: the data source owns the structure.                                                                                                                                                                                                                                                                            |
| `query?`          | `string`                                                     | `''`    | Bindable search text; kept when the palette closes. Set it from outside to change the field.                                                                                                                                                                                                                                  |
| `filter?`         | `(items: readonly Item[], query: string) => readonly Item[]` |         | Replaces the default match, a case-insensitive substring of the label or a keyword. Returns the commands to show; they stay in the order of `items`.                                                                                                                                                                          |
| `loading?`        | `boolean`                                                    | `false` | Shows the loading text instead of the commands and announces it.                                                                                                                                                                                                                                                              |
| `closeOnOutside?` | `boolean`                                                    | `true`  | Closes on a click on the backdrop.                                                                                                                                                                                                                                                                                            |
| `labels?`         | `Partial<CommandPaletteLabels>`                              |         | Texts to use in place of the English defaults; leave out the ones to keep.                                                                                                                                                                                                                                                    |
| `onselect?`       | `(event: CommandPaletteSelectEvent<NoInfer<Item>>) => void`  |         | Runs when a command is chosen. The palette then closes unless `preventDefault()` was called.                                                                                                                                                                                                                                  |

Also takes every `DialogNativeProps` member except `onselect`.

### CommandPaletteItem

One command of a `CommandPalette`. Extra members are kept and reach the snippets, `filter` and `onselect`.

| Member      | Type                | Default | Description                                                                                                      |
| ----------- | ------------------- | ------- | ---------------------------------------------------------------------------------------------------------------- |
| `id`        | `string`            |         | Identity of the command. Non-empty and unique; CommandPalette throws otherwise. Option ids never derive from it. |
| `label`     | `string`            |         | Visible text and accessible name of the command.                                                                 |
| `keywords?` | `readonly string[]` |         | Extra words the default filter matches besides the label.                                                        |
| `group?`    | `string`            |         | Heading to list the command under. Commands without one come first, with no heading.                             |
| `shortcut?` | `string`            |         | Keyboard hint shown beside the label. Decoration only: it is hidden from assistive technology.                   |
| `disabled?` | `boolean`           | `false` | Keeps the command listed and announced, but never active and never run.                                          |

### DialogNativeProps

Native dialog attributes a Dialog forwards to its `<dialog>`; `class` goes there too.

Also takes every `HTMLAttributes<HTMLDialogElement>` member except `children`, `id`, `title`, `open`, `role`, `tabindex`, `closedby`, `onclose`, `oncancel`, `onclick`, `onkeydown`, `aria-label`, `aria-labelledby`, `aria-describedby`.

### DialogBehaviorProps

Behaviour shared by Dialog and the components built on it.

| Member            | Type                                       | Default | Description                                                                                                                                                                                                                                                                                                                   |
| ----------------- | ------------------------------------------ | ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `id?`             | `string`                                   |         | The dialog's id. Generated when omitted; related ids derive from it.                                                                                                                                                                                                                                                          |
| `trigger?`        | `Snippet<[DialogTriggerProps]>`            |         | Renders the control that opens the dialog, before the `<dialog>` element. Apply `{@attach attachment}` to a real button.                                                                                                                                                                                                      |
| `open?`           | `boolean`                                  | `false` | Bindable open state. Set it to open or close the dialog from outside.                                                                                                                                                                                                                                                         |
| `closeOnEscape?`  | `boolean`                                  | `true`  | Lets Escape close the dialog. When false, Escape is ignored.                                                                                                                                                                                                                                                                  |
| `closeOnOutside?` | `boolean`                                  | `false` | Requests a close when the backdrop is clicked.                                                                                                                                                                                                                                                                                |
| `restoreFocus?`   | `boolean`                                  | `true`  | Returns focus on close: to the trigger when one opened the dialog, otherwise to the element that had focus before opening. Focus an `onclose` handler sets is overwritten a tick later. When false, focus is left to the browser, which returns it to the element focused before opening; use `onclose` to move it elsewhere. |
| `preventScroll?`  | `boolean`                                  | `true`  | Locks document scrolling while open; nested dialogs share one lock.                                                                                                                                                                                                                                                           |
| `onopenchange?`   | `(event: DialogOpenChangeEvent) => void`   |         | Called after the dialog opened, or closed through a source the component saw.                                                                                                                                                                                                                                                 |
| `onrequestclose?` | `(event: DialogCloseRequestEvent) => void` |         | Called before an Escape, outside or `requestClose` close; `preventDefault()` keeps it open.                                                                                                                                                                                                                                   |
| `onclose?`        | `(event: DialogCloseEvent) => void`        |         | Called once after the dialog closed.                                                                                                                                                                                                                                                                                          |

### DialogTriggerProps

What the `trigger` snippet receives.

| Member       | Type                      | Default | Description                                                                                                                                                                                                                                                                                   |
| ------------ | ------------------------- | ------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `attachment` | `Attachment<HTMLElement>` |         | Attach to the one real button that opens the dialog with `{@attach attachment}`. It sets `aria-haspopup`, `aria-expanded` and `aria-controls`, gives the button an id when it has none, toggles the dialog on click, and returns focus to the button on close unless `restoreFocus` is false. |
| `open`       | `boolean`                 |         | Whether the dialog is open.                                                                                                                                                                                                                                                                   |

### DialogOpenChangeEvent

Payload of `onopenchange`.

| Member   | Type                     | Default | Description                |
| -------- | ------------------------ | ------- | -------------------------- |
| `open`   | `boolean`                |         | The new state.             |
| `source` | `DialogOpenChangeSource` |         | What caused the change.    |
| `dialog` | `HTMLDialogElement`      |         | The native dialog element. |

### DialogOpenChangeSource

What opened or closed a dialog. `native` is a close the browser started, such as `<form method="dialog">`.

```ts
type DialogOpenChangeSource = 'trigger' | 'programmatic' | 'escape' | 'outside' | 'native';
```

### DialogCloseRequestEvent

Payload of `onrequestclose`, sent before Escape, an outside click or `requestClose` closes the dialog.

| Member             | Type                                      | Default | Description                                       |
| ------------------ | ----------------------------------------- | ------- | ------------------------------------------------- |
| `source`           | `'programmatic' \| 'escape' \| 'outside'` |         | What asked for the close.                         |
| `returnValue`      | `string`                                  |         | The value the close would carry as `returnValue`. |
| `dialog`           | `HTMLDialogElement`                       |         | The native dialog element.                        |
| `defaultPrevented` | `boolean`                                 |         | True once `preventDefault` was called.            |
| `preventDefault`   | `() => void`                              |         | Keeps the dialog open.                            |

### DialogCloseEvent

Payload of `onclose`, sent once after the native dialog has closed.

| Member        | Type                     | Default | Description                                                                             |
| ------------- | ------------------------ | ------- | --------------------------------------------------------------------------------------- |
| `source`      | `DialogOpenChangeSource` |         | What caused the close.                                                                  |
| `returnValue` | `string`                 |         | The native `returnValue`: what was passed to `close`, or a submitting button's `value`. |
| `dialog`      | `HTMLDialogElement`      |         | The native dialog element.                                                              |

### DataDrivenAuthoring<Source extends object, Templates extends object = object>

Data owns collection structure; optional snippets customize its presentation.

```ts
type DataDrivenAuthoring<Source extends object, Templates extends object = object> = Source &
	Templates & {
		children?: never;
	};
```

### CommandPaletteSource<Item extends CommandPaletteItem>

The data a `CommandPalette` renders.

| Member  | Type              | Default | Description                                         |
| ------- | ----------------- | ------- | --------------------------------------------------- |
| `items` | `readonly Item[]` |         | The commands. Each id must be non-empty and unique. |

### CommandPaletteTemplates<Item extends CommandPaletteItem>

How a `CommandPalette` lets a consumer customize its presentation.

| Member   | Type                                       | Default | Description                                                                       |
| -------- | ------------------------------------------ | ------- | --------------------------------------------------------------------------------- |
| `item?`  | `Snippet<[Item, CommandPaletteItemState]>` |         | Renders a command's content inside its option in place of the label and shortcut. |
| `empty?` | `Snippet`                                  |         | Renders in place of the `labels.empty` text when no command matches.              |

### CollectionItemState

State a collection item snippet receives about the item it renders.

| Member     | Type      | Default | Description                                                   |
| ---------- | --------- | ------- | ------------------------------------------------------------- |
| `active`   | `boolean` |         | True when this is the collection's active (highlighted) item. |
| `disabled` | `boolean` |         | True when the item cannot be activated or selected.           |

### CommandPaletteItemState

What the `item` snippet receives about the command it renders.

| Member     | Type      | Default | Description                                                   |
| ---------- | --------- | ------- | ------------------------------------------------------------- |
| `active`   | `boolean` |         | True when this is the collection's active (highlighted) item. |
| `disabled` | `boolean` |         | True when the item cannot be activated or selected.           |

### CommandPaletteLabels

Every text a `CommandPalette` shows or announces.

| Member        | Type     | Default                      | Description                                                                         |
| ------------- | -------- | ---------------------------- | ----------------------------------------------------------------------------------- |
| `title`       | `string` | `'Command palette'`          | Name of the dialog; visually hidden.                                                |
| `search`      | `string` | `'Search commands'`          | Accessible name of the search field.                                                |
| `placeholder` | `string` | `'Type a command or search'` | Placeholder of the search field.                                                    |
| `list`        | `string` | `'Commands'`                 | Accessible name of the list of commands.                                            |
| `empty`       | `string` | `'No commands found.'`       | Announced and shown when no command matches, unless an `empty` snippet replaces it. |
| `loading`     | `string` | `'Loading commands'`         | Announced and shown while `loading` is true.                                        |

### CommandPaletteSelectEvent<Item extends CommandPaletteItem = CommandPaletteItem>

Passed to `onselect` when a command is chosen.

| Member           | Type                         | Default | Description                                                                 |
| ---------------- | ---------------------------- | ------- | --------------------------------------------------------------------------- |
| `item`           | `Item`                       |         | The chosen command.                                                         |
| `source`         | `CommandPaletteSelectSource` |         | Whether Enter or a click chose it.                                          |
| `preventDefault` | `() => void`                 |         | Keeps the palette open. Without a call, it closes after `onselect` returns. |

### CommandPaletteSelectSource

What ran a command: the Enter key or a click or tap.

```ts
type CommandPaletteSelectSource = 'keyboard' | 'pointer';
```

## Examples

### Default and the mod+K shortcut

```svelte
<script module lang="ts">
	import { CommandPalette } from '@tosic/uikit-svelte/command-palette';

	const commands = [
		{ id: 'new', label: 'New transaction', shortcut: 'N' },
		{ id: 'search', label: 'Search transactions', keywords: ['find'], shortcut: 'S' },
		{ id: 'export', label: 'Export report', disabled: true },
		{ id: 'settings', label: 'Open settings', group: 'Go to', keywords: ['preferences'] },
		{ id: 'accounts', label: 'Open accounts', group: 'Go to' },
		{ id: 'theme', label: 'Switch theme', group: 'View' },
		{ id: 'density', label: 'Change density', group: 'View' }
	];
</script>

<script lang="ts">
	import { shortcut } from '@tosic/uikit-svelte/attachments';

	let open1 = $state(false);
	let last = $state('Nothing run yet');
	function run(label: string): void {
		last = `Ran ${label}`;
	}
</script>

<div class="frame">
	<button
		type="button"
		onclick={() => (open1 = true)}
		{@attach shortcut('mod+k', () => (open1 = true), {
			scope: 'document',
			allowInEditable: true
		})}
	>
		Commands <kbd>Mod</kbd>+<kbd>K</kbd>
	</button>
	<output>{last}</output>
	<CommandPalette
		bind:open={open1}
		items={commands}
		onselect={({ item, source }) => run(`${item.label} (${source})`)}
	/>
</div>
```

### Groups and disabled commands

```svelte
<script module lang="ts">
	import { CommandPalette } from '@tosic/uikit-svelte/command-palette';

	const commands = [
		{ id: 'new', label: 'New transaction', shortcut: 'N' },
		{ id: 'search', label: 'Search transactions', keywords: ['find'], shortcut: 'S' },
		{ id: 'export', label: 'Export report', disabled: true },
		{ id: 'settings', label: 'Open settings', group: 'Go to', keywords: ['preferences'] },
		{ id: 'accounts', label: 'Open accounts', group: 'Go to' },
		{ id: 'theme', label: 'Switch theme', group: 'View' },
		{ id: 'density', label: 'Change density', group: 'View' }
	];
</script>

<script lang="ts">
	let open2 = $state(false);
	let last = $state('Nothing run yet');
	function run(label: string): void {
		last = `Ran ${label}`;
	}
</script>

<div class="frame">
	<button type="button" onclick={() => (open2 = true)}>Open palette</button>
	<p>Grouped commands come after the ungrouped ones; Export report is announced but skipped.</p>
	<CommandPalette bind:open={open2} items={commands} onselect={({ item }) => run(item.label)} />
</div>
```

### Item snippet

```svelte
<script module lang="ts">
	import { CommandPalette } from '@tosic/uikit-svelte/command-palette';

	const commands = [
		{ id: 'new', label: 'New transaction', shortcut: 'N' },
		{ id: 'search', label: 'Search transactions', keywords: ['find'], shortcut: 'S' },
		{ id: 'export', label: 'Export report', disabled: true },
		{ id: 'settings', label: 'Open settings', group: 'Go to', keywords: ['preferences'] },
		{ id: 'accounts', label: 'Open accounts', group: 'Go to' },
		{ id: 'theme', label: 'Switch theme', group: 'View' },
		{ id: 'density', label: 'Change density', group: 'View' }
	];
</script>

<script lang="ts">
	let open3 = $state(false);
	let last = $state('Nothing run yet');
	function run(label: string): void {
		last = `Ran ${label}`;
	}
</script>

<div class="frame">
	<button type="button" onclick={() => (open3 = true)}>Open palette</button>
	<CommandPalette bind:open={open3} items={commands} onselect={({ item }) => run(item.label)}>
		{#snippet item(entry, state)}
			<span>{state.active ? '> ' : ''}{entry.label}</span>
		{/snippet}
	</CommandPalette>
</div>
```

### Keep open and bound query

```svelte
<script module lang="ts">
	import { CommandPalette } from '@tosic/uikit-svelte/command-palette';

	const commands = [
		{ id: 'new', label: 'New transaction', shortcut: 'N' },
		{ id: 'search', label: 'Search transactions', keywords: ['find'], shortcut: 'S' },
		{ id: 'export', label: 'Export report', disabled: true },
		{ id: 'settings', label: 'Open settings', group: 'Go to', keywords: ['preferences'] },
		{ id: 'accounts', label: 'Open accounts', group: 'Go to' },
		{ id: 'theme', label: 'Switch theme', group: 'View' },
		{ id: 'density', label: 'Change density', group: 'View' }
	];
</script>

<script lang="ts">
	let open4 = $state(false);
	let last = $state('Nothing run yet');
	let keepOpen = $state(false);
	let query = $state('');
	function run(label: string): void {
		last = `Ran ${label}`;
	}
</script>

<div class="frame">
	<button type="button" onclick={() => (open4 = true)}>Open palette</button>
	<label>Query <input bind:value={query} /></label>
	<label><input type="checkbox" bind:checked={keepOpen} /> Keep open after running</label>
	<output>{last}</output>
	<CommandPalette
		bind:open={open4}
		bind:query
		items={commands}
		onselect={(event) => {
			if (keepOpen) event.preventDefault();

			run(event.item.label);
		}}
	/>
</div>
```

### Custom filter

```svelte
<script module lang="ts">
	import { CommandPalette } from '@tosic/uikit-svelte/command-palette';

	const commands = [
		{ id: 'new', label: 'New transaction', shortcut: 'N' },
		{ id: 'search', label: 'Search transactions', keywords: ['find'], shortcut: 'S' },
		{ id: 'export', label: 'Export report', disabled: true },
		{ id: 'settings', label: 'Open settings', group: 'Go to', keywords: ['preferences'] },
		{ id: 'accounts', label: 'Open accounts', group: 'Go to' },
		{ id: 'theme', label: 'Switch theme', group: 'View' },
		{ id: 'density', label: 'Change density', group: 'View' }
	];
</script>

<script lang="ts">
	let open5 = $state(false);
</script>

<div class="frame">
	<button type="button" onclick={() => (open5 = true)}>Open palette</button>
	<p>The filter matches words that start with the query.</p>
	<CommandPalette
		bind:open={open5}
		items={commands}
		filter={(all, text) =>
			all.filter((entry) =>
				entry.label
					.toLowerCase()
					.split(' ')
					.some((word) => word.startsWith(text.toLowerCase().trim()))
			)}
	/>
</div>
```

### Loading and empty

```svelte
<script module lang="ts">
	import { CommandPalette } from '@tosic/uikit-svelte/command-palette';

	const commands = [
		{ id: 'new', label: 'New transaction', shortcut: 'N' },
		{ id: 'search', label: 'Search transactions', keywords: ['find'], shortcut: 'S' },
		{ id: 'export', label: 'Export report', disabled: true },
		{ id: 'settings', label: 'Open settings', group: 'Go to', keywords: ['preferences'] },
		{ id: 'accounts', label: 'Open accounts', group: 'Go to' },
		{ id: 'theme', label: 'Switch theme', group: 'View' },
		{ id: 'density', label: 'Change density', group: 'View' }
	];
</script>

<script lang="ts">
	let open6 = $state(false);
	let loading = $state(false);
	let custom = $state(false);
</script>

<div class="frame">
	<button type="button" onclick={() => (open6 = true)}>Open palette</button>
	<label><input type="checkbox" bind:checked={loading} /> Loading</label>
	<label><input type="checkbox" bind:checked={custom} /> Custom empty state</label>
	<p>Type something that matches nothing to see the empty state.</p>
	<CommandPalette bind:open={open6} items={commands} {loading}>
		{#snippet empty()}
			{#if custom}<strong>Nothing to run. Try another word.</strong>{/if}
		{/snippet}
	</CommandPalette>
</div>
```

### Labels

```svelte
<script module lang="ts">
	import { CommandPalette } from '@tosic/uikit-svelte/command-palette';

	const commands = [
		{ id: 'new', label: 'New transaction', shortcut: 'N' },
		{ id: 'search', label: 'Search transactions', keywords: ['find'], shortcut: 'S' },
		{ id: 'export', label: 'Export report', disabled: true },
		{ id: 'settings', label: 'Open settings', group: 'Go to', keywords: ['preferences'] },
		{ id: 'accounts', label: 'Open accounts', group: 'Go to' },
		{ id: 'theme', label: 'Switch theme', group: 'View' },
		{ id: 'density', label: 'Change density', group: 'View' }
	];
</script>

<script lang="ts">
	let open7 = $state(false);
	let german = $state(false);
</script>

<div class="frame">
	<button type="button" onclick={() => (open7 = true)}>Open palette</button>
	<label><input type="checkbox" bind:checked={german} /> German texts</label>
	<CommandPalette
		bind:open={open7}
		items={commands}
		labels={german
			? {
					title: 'Befehle',
					search: 'Befehle suchen',
					placeholder: 'Befehl eingeben',
					list: 'Befehle',
					empty: 'Nichts gefunden'
				}
			: undefined}
	/>
</div>
```
