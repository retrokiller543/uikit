# Skeleton

<!-- Generated from this package's TypeScript declarations and Storybook stories. Do not edit by hand. -->

The exports documented here come from `@tosic/uikit-svelte/attachments`.

## API

### skeleton

Replaces an element's content with a loading skeleton while it is attached.

It marks text and replaced elements (inputs, images, media and so on) inside the root with
`data-ui-skeleton-text` and `data-ui-skeleton-block` for the theme to paint, sets
`data-ui-skeleton-root` and `data-ui-skeleton-animation` on the root, and by default sets
`aria-busy` and `inert`. Cleanup (or the promise settling, see below) removes everything it
added and restores the previous attribute values, so the content shows again unchanged. What
the app set itself stays the app's: on a root that is already busy or inert, the skeleton neither
sets nor restores that attribute, so the app may clear it while loading.

Pass a promise, either as `options.promise` or as the first argument of the second overload, to
remove the skeleton automatically one task after it settles; rejection counts as settled too.
Otherwise remove it by unmounting the element or re-running the attachment, typically by
attaching it conditionally while loading.

Use `expectedCount` with a `placeholderTemplate` (or a direct `template[data-ui-skeleton-template]`)
to generate placeholder rows before data exists. With `secure: true` the original children are
detached from the DOM so sensitive content is not readable while loading; it requires a
container root (not inputs, images, media, iframes, svg and similar) and throws otherwise.

```ts
function skeleton(options?: SkeletonOptions | undefined): Attachment<HTMLElement>;
function skeleton(
	promise: PromiseLike<unknown>,
	options?: SkeletonPromiseOptions | undefined
): Attachment<HTMLElement>;
```

**Example**

```svelte
<ul {@attach skeleton({ expectedCount: 5, placeholderHeight: '3rem' })}>...</ul>
```

### SkeletonOptions

Options for `skeleton`.

| Option                 | Type                   | Default     | Description                                                                                    |
| ---------------------- | ---------------------- | ----------- | ---------------------------------------------------------------------------------------------- |
| `animation?`           | `SkeletonAnimation`    | `'wave'`    | Skeleton motion treatment.                                                                     |
| `promise?`             | `PromiseLike<unknown>` |             | Automatically removes skeleton state after this promise settles.                               |
| `secure?`              | `boolean`              | `false`     | Physically detaches original descendants from the live DOM while active.                       |
| `targets?`             | `string`               |             | Additional elements to paint as complete skeleton blocks.                                      |
| `exclude?`             | `string`               |             | Subtrees excluded from automatic and explicit skeleton paint.                                  |
| `observe?`             | `boolean`              | `true`      | Watches DOM updates under the root and skeletonizes new content.                               |
| `expectedCount?`       | `number`               |             | Keeps this many direct items in the placeholder target while loading.                          |
| `replaceExisting?`     | `boolean`              | `false`     | Keeps existing items mounted but replaces them visually with generated placeholders.           |
| `placeholderTarget?`   | `string`               |             | Descendant collection that receives generated placeholders. Defaults to the attached root.     |
| `placeholderTemplate?` | `string`               |             | Template used for generated items. Defaults to a direct `template[data-ui-skeleton-template]`. |
| `placeholderHeight?`   | `SkeletonLength`       | `'2.75rem'` | Reserved block size for generated rows. Match the loaded item size for seamless reveal.        |
| `inert?`               | `boolean`              | `true`      | Removes the loading subtree from interaction and sequential focus.                             |
| `busy?`                | `boolean`              | `true`      | Sets aria-busy while the attachment is active.                                                 |
| `disabled?`            | `boolean`              | `false`     | Skips the attachment when true, leaving the content untouched. Read when the element mounts.   |

### SkeletonAnimation

Motion of the loading placeholder: a pulsing fade, a sweeping highlight, or none.

```ts
type SkeletonAnimation = 'pulse' | 'wave' | 'none';
```

### SkeletonLength

A CSS length: a number of pixels or any CSS length string such as `'2rem'`.

```ts
type SkeletonLength = number | string;
```

### Attachment<T extends EventTarget = Element>

A function run when an element mounts, returning an optional cleanup run when it unmounts.

Structurally identical to Svelte's `Attachment`, so every core attachment can be used with
`{@attach}` directly and called by hand from plain DOM code such as an Astro controller.

```ts
type Attachment<T extends EventTarget = Element> = (element: T) => void | (() => void);
```

### SkeletonPromiseOptions

Options for the `skeleton(promise, options)` form: every `SkeletonOptions` field except `promise`.

| Option                 | Type                | Default     | Description                                                                                    |
| ---------------------- | ------------------- | ----------- | ---------------------------------------------------------------------------------------------- |
| `animation?`           | `SkeletonAnimation` | `'wave'`    | Skeleton motion treatment.                                                                     |
| `secure?`              | `boolean`           | `false`     | Physically detaches original descendants from the live DOM while active.                       |
| `targets?`             | `string`            |             | Additional elements to paint as complete skeleton blocks.                                      |
| `exclude?`             | `string`            |             | Subtrees excluded from automatic and explicit skeleton paint.                                  |
| `observe?`             | `boolean`           | `true`      | Watches DOM updates under the root and skeletonizes new content.                               |
| `expectedCount?`       | `number`            |             | Keeps this many direct items in the placeholder target while loading.                          |
| `replaceExisting?`     | `boolean`           | `false`     | Keeps existing items mounted but replaces them visually with generated placeholders.           |
| `placeholderTarget?`   | `string`            |             | Descendant collection that receives generated placeholders. Defaults to the attached root.     |
| `placeholderTemplate?` | `string`            |             | Template used for generated items. Defaults to a direct `template[data-ui-skeleton-template]`. |
| `placeholderHeight?`   | `SkeletonLength`    | `'2.75rem'` | Reserved block size for generated rows. Match the loaded item size for seamless reveal.        |
| `inert?`               | `boolean`           | `true`      | Removes the loading subtree from interaction and sequential focus.                             |
| `busy?`                | `boolean`           | `true`      | Sets aria-busy while the attachment is active.                                                 |
| `disabled?`            | `boolean`           | `false`     | Skips the attachment when true, leaving the content untouched. Read when the element mounts.   |

## Examples

### Existing content

```svelte
<script>
	import { skeleton } from '@tosic/uikit-svelte/attachments';
</script>

<section class="card" {@attach true && skeleton({ animation: 'wave' })}>
	<header>
		<span class="avatar" aria-hidden="true">EA</span>
		<span>
			<small>Everyday account</small>
			<strong>$12,480.32</strong>
		</span>
	</header>
	<p>Cleared balance across all connected accounts, updated two minutes ago.</p>
	<footer>
		<button type="button">Transfer</button>
		<button type="button">Add funds</button>
	</footer>
</section>
```

### Promise with placeholders

```svelte
<script lang="ts">
	import { skeleton } from '@tosic/uikit-svelte/attachments';

	type Entry = { id: number; merchant: string; when: string; amount: string };
	let entries = $state.raw<Entry[]>([]);
	let request = $state.raw(load());
	function load(): Promise<void> {
		entries = [];
		return new Promise((resolve) => setTimeout(resolve, 1000)).then(() => {
			entries = [
				{ id: 1, merchant: 'Coffee House', when: 'Today', amount: '-$4.80' },
				{ id: 2, merchant: 'Salary', when: 'Yesterday', amount: '$3,240.00' },
				{ id: 3, merchant: 'Electric utility', when: '18 Aug', amount: '-$86.20' }
			];
		});
	}
</script>

<div class="stack">
	<button type="button" onclick={() => (request = load())}>Reload</button>
	<ul
		class="card rows"
		{@attach skeleton(request, { expectedCount: 3, placeholderHeight: '3rem' })}
	>
		{#each entries as entry (entry.id)}
			<li>
				<span><strong>{entry.merchant}</strong><small>{entry.when}</small></span>
				<span>{entry.amount}</span>
			</li>
		{/each}
	</ul>
</div>
```
