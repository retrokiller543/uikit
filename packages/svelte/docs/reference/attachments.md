# Reference: @tosic/uikit-svelte/attachments

<!-- Generated from this package's TypeScript declarations and Storybook stories. Do not edit by hand. -->

The exports documented here come from `@tosic/uikit-svelte/attachments`.

## API

### fileDrop

Makes the element a drop target for files.

Only drags whose types include `Files` count: text and link drags pass through untouched, and
`preventDefault` is called only for file drags, so the browser does not open a dropped file.
Entering and leaving child elements fire their own events, so a depth counter keeps
`onDragging(true)` steady until the drag leaves the element. Listeners are removed on cleanup.

```ts
function fileDrop(options: FileDropOptions): Attachment<HTMLElement>;
```

**Example**

```svelte
<div {@attach fileDrop({ onDrop: (files) => upload(files), onDragging: (on) => (over = on) })}>
	...
</div>
```

### FileDropOptions

Options for `fileDrop`.

| Option        | Type                                        | Default | Description                                                                            |
| ------------- | ------------------------------------------- | ------- | -------------------------------------------------------------------------------------- |
| `onDrop`      | `(files: File[], event: DragEvent) => void` |         | Called with the files dropped on the element, in the order the browser lists them.     |
| `onDragging?` | `(dragging: boolean) => void`               |         | Called when a file drag enters the element (true) and when it leaves or drops (false). |
| `disabled?`   | `boolean`                                   | `false` | Ignores drags and leaves the browser's default drop handling alone when true.          |

### Attachment<T extends EventTarget = Element>

A function run when an element mounts, returning an optional cleanup run when it unmounts.

Structurally identical to Svelte's `Attachment`, so every core attachment can be used with
`{@attach}` directly and called by hand from plain DOM code such as an Astro controller.

```ts
type Attachment<T extends EventTarget = Element> = (element: T) => void | (() => void);
```
