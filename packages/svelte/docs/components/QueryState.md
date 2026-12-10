# QueryState

<!-- Generated from this package's TypeScript declarations and Storybook stories. Do not edit by hand. -->

The exports documented here come from `@tosic/uikit-svelte/attachments`, `@tosic/uikit-svelte/query-state`, `@tosic/uikit-svelte/skeleton`, `@tosic/uikit-svelte`.

## API

### QueryState

A region that stays mounted while a consumer-controlled query moves between states. It fetches,
retries and delays nothing: pass the `state`, and `pending` with the rows, cards or form the
loaded surface will take, so nothing shifts when it arrives. It is `aria-busy` while `initial`,
`pending` or `refreshing`. `onretry` is called by a real button inside the `error` state; the
request itself is yours. A retry button with no `error` snippet is an unexplained button, so
pass `error` whenever you pass `onretry`.

A named region is a landmark, and one per card clutters landmark navigation. So the name is
optional: with `aria-label` or `aria-labelledby` the element is a `role="region"` landmark;
without one it is a plain `div`. Name it only when the surface is important enough to navigate
to, and keep the name the same in every state.

When the retry button had focus and `state` leaves `error`, the button unmounts and focus
would fall to the document. If it does, the region (which has `tabindex="-1"`) takes focus.

Set `retainStale` to keep the loaded content, its mounted state and scroll position during a
refresh. The `pending` and `refreshing` snippets are decorative: they are hidden from assistive
technology and inert, so put nothing there a user must reach.

Announcements come from `errorAnnouncement` and `completeAnnouncement`, spoken politely when
`state` becomes `error`, or `ready` or `empty` (both are a completion). They live in a visually
hidden sibling that follows the region and is mounted with it, because a busy region does not
announce its own changes. The component therefore renders two elements;
`class` and other attributes go to the region.

**Example**

```svelte
<QueryState state={query.state} aria-label="Accounts" onretry={query.retry}>
	{#snippet pending({ count })}
		{#each { length: count } as _}<SkeletonLines width="60%" />{/each}
	{/snippet}
	{#snippet error()}<p>Accounts could not be loaded.</p>{/snippet}
	<AccountList accounts={query.data} />
</QueryState>
```

**Props:** `QueryStateProps`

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

### QueryStatus

Where the consumer's query stands. `initial` and `pending` show the pending template and are
busy; `refreshing` shows the stale content (with `retainStale`) or the pending template again.

```ts
type QueryStatus = 'initial' | 'pending' | 'ready' | 'refreshing' | 'empty' | 'error';
```

### QueryStateProps

Props of `QueryState`. Other attributes, `class` included, go to the region `<div>`.

| Member                  | Type                         | Default       | Description                                                                                       |
| ----------------------- | ---------------------------- | ------------- | ------------------------------------------------------------------------------------------------- |
| `state`                 | `QueryStatus`                |               | Controlled state. Fetching, retrying and moving between states stay with the consumer.            |
| `pending?`              | `Snippet<[PendingGeometry]>` |               | Placeholder for the surface while it loads. It is decorative, so it is hidden and inert.          |
| `refreshing?`           | `Snippet`                    |               | Optional cue shown while stale content is refreshed. It is decorative, so it is hidden and inert. |
| `empty?`                | `Snippet`                    |               | Shown when the result is empty.                                                                   |
| `error?`                | `Snippet`                    |               | Shown when the query failed, above the retry button. Pass it whenever you pass `onretry`.         |
| `children?`             | `Snippet`                    |               | The loaded content.                                                                               |
| `retainStale?`          | `boolean`                    | `false`       | Keeps the loaded content mounted, with its scroll position, while `state` is `refreshing`.        |
| `pendingKind?`          | `PendingKind`                | `'rows'`      | Shape handed to `pending`.                                                                        |
| `pendingCount?`         | `number`                     | `3`           | Count handed to `pending`, floored and clamped to at least 1.                                     |
| `onretry?`              | `() => void`                 |               | Called when the retry button is activated. Without it no button renders.                          |
| `retryLabel?`           | `string`                     | `'Try again'` | Text of the retry button.                                                                         |
| `errorAnnouncement?`    | `string`                     |               | Politely announced when `state` becomes `error`.                                                  |
| `completeAnnouncement?` | `string`                     |               | Politely announced when `state` becomes `ready` or `empty`.                                       |

Also takes every member of `NativeQueryStateProps`.

Takes exactly one alternative of `OptionalName`.

### NativeQueryStateProps

Native `<div>` attributes, minus those the region owns.

Also takes every `HTMLAttributes<HTMLDivElement>` member except `children`, `role`, `tabindex`, `aria-label`, `aria-labelledby`, `aria-busy`.

### OptionalName

An optional name. Named, the `<div>` is a `region` landmark; unnamed it has no role. Giving both
`aria-label` and `aria-labelledby` is a type error.

```ts
type OptionalName =
	| AccessibleName
	| {
			'aria-label'?: never;
			'aria-labelledby'?: never;
	  };
```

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

### PendingGeometry

What the `pending` snippet receives: the geometry of the surface it stands in for.

| Member  | Type          | Default | Description                                 |
| ------- | ------------- | ------- | ------------------------------------------- |
| `kind`  | `PendingKind` |         | The shape of the eventual surface.          |
| `count` | `number`      |         | How many rows or cards to draw, at least 1. |

### PendingKind

The surface a pending template should imitate.

```ts
type PendingKind = 'rows' | 'cards' | 'form';
```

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

### SkeletonLength

A CSS length: a number of pixels or any CSS length string such as `'2rem'`.

```ts
type SkeletonLength = number | string;
```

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

### Every state

```svelte
<script module lang="ts">
	import { QueryState, type QueryStatus } from '@tosic/uikit-svelte/query-state';
	import { Skeleton, SkeletonLines } from '@tosic/uikit-svelte/skeleton';

	const states: QueryStatus[] = ['pending', 'ready', 'refreshing', 'empty', 'error'];
</script>

<script lang="ts">
	let current = $state<QueryStatus>('pending');
	let retries = $state(0);
</script>

<div class="column">
	<div class="row" role="group" aria-label="State">
		{#each states as next (next)}
			<button type="button" aria-pressed={current === next} onclick={() => (current = next)}>
				{next}
			</button>
		{/each}
	</div>
	<QueryState
		state={current}
		aria-label="Accounts"
		pendingCount={2}
		errorAnnouncement="Accounts failed to load"
		completeAnnouncement="Accounts loaded"
		onretry={() => (retries += 1)}
	>
		{#snippet pending({ count })}
			{#each { length: count } as _, index (index)}
				<div class="item">
					<Skeleton width={40} height={40} shape="circle" />
					<SkeletonLines lines={2} width="60%" />
				</div>
			{/each}
		{/snippet}
		{#snippet empty()}<p>No accounts yet.</p>{/snippet}
		{#snippet error()}<p>Accounts could not be loaded.</p>{/snippet}
		<ul>
			<li>Everyday account</li>
			<li>Savings</li>
		</ul>
	</QueryState>
	<p>retries: {retries}</p>
</div>
```

### Retain stale content

```svelte
<script lang="ts">
	import { QueryState, type QueryStatus } from '@tosic/uikit-svelte/query-state';

	let retained = $state<QueryStatus>('ready');
	let draft = $state('Everyday account');
</script>

<div class="column">
	<button type="button" onclick={() => (retained = retained === 'ready' ? 'refreshing' : 'ready')}>
		{retained === 'ready' ? 'Refresh' : 'Finish refresh'}
	</button>
	<QueryState state={retained} aria-label="Account name" retainStale>
		{#snippet refreshing()}<small>Updating...</small>{/snippet}
		<label>Name <input bind:value={draft} /></label>
	</QueryState>
</div>
```
