# Skeleton

<!-- Generated from this package's TypeScript declarations and Storybook stories. Do not edit by hand. -->

The exports documented here come from `@tosic/uikit-svelte/attachments`, `@tosic/uikit-svelte/skeleton`.

## API

### Skeleton

One decorative loading block with explicit geometry. Use it inside a region carrying the
`skeleton` attachment when the loading layout needs a non-text shape such as an avatar,
thumbnail, control or chart; `SkeletonLines` covers text. Numbers are pixel lengths; strings may
be any CSS length. Match `width`, `height` and `minWidth` to the loaded element to prevent
layout shift.

For generated collection placeholders, put blocks inside the single top-level element of a
direct `<template data-ui-skeleton-template>` and set `placeholderHeight` to the loaded row
height. The attachment keeps this static geometry when it sanitizes generated templates with
`secure: true`.

The block takes no children and no label: it is always `aria-hidden`, and the attached
container carries the loading semantics (`aria-busy` and `inert` by default). `shape` is
exposed as `data-shape`; the theme draws the fill and the radius. `class` and other attributes
go to the root `<span>`.

**Example**

```svelte
<div {@attach loading && skeleton({ expectedCount: 3, placeholderHeight: '4rem', secure: true })}>
	<template data-ui-skeleton-template>
		<article><Skeleton width="2.5rem" height="2.5rem" shape="circle" /></article>
	</template>
</div>
```

**Props:** `SkeletonProps`

### SkeletonLines

Decorative loading lines for a heading or a short passage. Use it inside a region carrying the
`skeleton` attachment when an explicit loading template needs text-shaped geometry; use
`Skeleton` for non-text surfaces. `lines` is floored and clamped to at least one, and the final
line takes `lastLineWidth` only when more than one line is rendered.

Match `width` and `lastLineWidth` to the loaded text. Line height and the gap between lines
belong to the theme. For generated collection placeholders, place the group inside the single
top-level element of a direct `<template data-ui-skeleton-template>` and set
`placeholderHeight` to the loaded row height.

The group takes no children and no real copy; place several groups or blocks as siblings
instead. It and its lines are always `aria-hidden`, so expose the loading state on the attached
container. `class` and other attributes go to the root `<span>`.

**Example**

```svelte
<SkeletonLines lines={2} width="72%" lastLineWidth="84%" />
```

**Props:** `SkeletonLinesProps`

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

### SkeletonProps

Props of `Skeleton`. Other attributes, `class` included, go to the root `<span>`.

| Member      | Type             | Default     | Description                                                                                                        |
| ----------- | ---------------- | ----------- | ------------------------------------------------------------------------------------------------------------------ |
| `width?`    | `SkeletonLength` | `'100%'`    | Inline size of the block: a number of pixels or any CSS length. Match the loaded element.                          |
| `height?`   | `SkeletonLength` |             | Block size of the block: a number of pixels or any CSS length. Match the loaded element. Unset, the theme decides. |
| `minWidth?` | `SkeletonLength` |             | Smallest inline size of the block, as a number of pixels or any CSS length.                                        |
| `shape?`    | `SkeletonShape`  | `'rounded'` | Silhouette of the block, exposed as `data-shape`; the theme draws it.                                              |

Also takes every member of `NativeSkeletonProps`.

### NativeSkeletonProps

Native `<span>` attributes, minus those a skeleton placeholder owns.

Also takes every `HTMLAttributes<HTMLSpanElement>` member except `children`, `aria-hidden`.

### SkeletonShape

The shape of a `Skeleton` block, exposed as `data-shape`.

```ts
type SkeletonShape = 'rectangle' | 'rounded' | 'circle';
```

### SkeletonLinesProps

Props of `SkeletonLines`. Other attributes, `class` included, go to the root `<span>`.

| Member           | Type             | Default  | Description                                                           |
| ---------------- | ---------------- | -------- | --------------------------------------------------------------------- |
| `lines?`         | `number`         | `1`      | Number of lines, floored and clamped to at least one.                 |
| `width?`         | `SkeletonLength` | `'100%'` | Inline size of the whole group: a number of pixels or any CSS length. |
| `lastLineWidth?` | `SkeletonLength` | `'68%'`  | Inline size of the final line when more than one line is rendered.    |

Also takes every member of `NativeSkeletonProps`.

## Examples

### Shapes

```svelte
<script>
	import { Skeleton } from '@tosic/uikit-svelte/skeleton';
</script>

<div class="row">
	<Skeleton width={48} height={48} shape="circle" />
	<Skeleton width={96} height={48} shape="rounded" />
	<Skeleton width={96} height={48} shape="rectangle" />
</div>
```

### Text

```svelte
<script>
	import { SkeletonLines } from '@tosic/uikit-svelte/skeleton';
</script>

<div class="column">
	<SkeletonLines width="40%" />
	<SkeletonLines lines={3} lastLineWidth="52%" />
</div>
```

### Generated placeholders

```svelte
<script lang="ts">
	import { Skeleton, SkeletonLines } from '@tosic/uikit-svelte/skeleton';

	import { skeleton } from '@tosic/uikit-svelte/attachments';

	let loading = $state(true);
</script>

<div class="column">
	<button type="button" onclick={() => (loading = !loading)}>
		{loading ? 'Finish loading' : 'Load again'}
	</button>
	<div
		class="column"
		{@attach loading && skeleton({ expectedCount: 3, placeholderHeight: '4rem', secure: true })}
	>
		<template data-ui-skeleton-template>
			<article class="item">
				<Skeleton width={40} height={40} shape="circle" />
				<SkeletonLines lines={2} width="70%" />
			</article>
		</template>
		{#if !loading}
			{#each ['Coffee House', 'Salary', 'Electric utility'] as merchant (merchant)}
				<article class="item"><strong>{merchant}</strong></article>
			{/each}
		{/if}
	</div>
</div>
```
