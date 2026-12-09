# Shortcut

<!-- Generated from this package's TypeScript declarations and Storybook stories. Do not edit by hand. -->

The exports documented here come from `@tosic/uikit-svelte/attachments`.

## API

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

## Examples

### Focus scoped

```svelte
<script lang="ts">
	import { shortcut } from '@tosic/uikit-svelte/attachments';

	let scoped = $state(0);
</script>

<div class="scope" {@attach shortcut('Mod+K', () => (scoped += 1))}>
	<button type="button">Focus me, then press <kbd>Mod</kbd>+<kbd>K</kbd></button>
	<input aria-label="Typing here is ignored" placeholder="Typing here is ignored" />
	<output>Pressed {scoped} times</output>
</div>
```

### Document scope

```svelte
<script lang="ts">
	import { shortcut } from '@tosic/uikit-svelte/attachments';

	let global = $state(0);
</script>

<div class="scope" {@attach shortcut('Shift+?', () => (global += 1), { scope: 'document' })}>
	<p>Press <kbd>?</kbd> anywhere on the page.</p>
	<output>Pressed {global} times</output>
</div>
```
