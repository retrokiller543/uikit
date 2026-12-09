# ObserveIntersection

<!-- Generated from this package's TypeScript declarations and Storybook stories. Do not edit by hand. -->

The exports documented here come from `@tosic/uikit-svelte/attachments`.

## API

### observeIntersection

Calls `callback` whenever the element's visibility crosses a threshold. The browser delivers an
initial observation shortly after mount, so the callback also reports the starting state.

One callback runs per observer entry (more than one can arrive in a batch). With `once`, the
element stops being observed after the first intersecting entry. Throws when
`IntersectionObserver` is unavailable, so only attach it in the browser. Cleanup disconnects
the observer.

```ts
function observeIntersection(
	callback: (observation: IntersectionObservation) => void,
	options?: ObserveIntersectionOptions
): Attachment<Element>;
```

**Example**

```svelte
<div {@attach observeIntersection(({ intersecting }) => intersecting && load(), { once: true })} />
```

### IntersectionObservation

A simplified view of one `IntersectionObserverEntry`, passed to the `observeIntersection` callback.

| Member               | Type                        | Default | Description                                                                                          |
| -------------------- | --------------------------- | ------- | ---------------------------------------------------------------------------------------------------- |
| `target`             | `Element`                   |         | The observed element.                                                                                |
| `intersecting`       | `boolean`                   |         | True while the target intersects the root (`entry.isIntersecting`).                                  |
| `ratio`              | `number`                    |         | Fraction of the target that is visible, from 0 to 1 (`entry.intersectionRatio`).                     |
| `boundingClientRect` | `DOMRectReadOnly`           |         | Bounding rectangle of the target in viewport coordinates.                                            |
| `intersectionRect`   | `DOMRectReadOnly`           |         | The visible part of the target.                                                                      |
| `rootBounds`         | `DOMRectReadOnly \| null`   |         | Rectangle of the root, or null when the root is in another origin's frame.                           |
| `time`               | `number`                    |         | Timestamp of the observation in milliseconds, relative to the document's time origin (`entry.time`). |
| `entry`              | `IntersectionObserverEntry` |         | The raw browser entry, for anything not exposed above.                                               |

### ObserveIntersectionOptions

Options for `observeIntersection`: the standard `IntersectionObserverInit` fields (`root`,
`rootMargin`, `threshold`) plus the extras below. `delay` and `trackVisibility` are passed
through when set, where the browser supports them.

| Option          | Type                          | Default                | Description                                                                                                                 |
| --------------- | ----------------------------- | ---------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `root?`         | `Element \| Document \| null` | `the browser viewport` | Element or document used as the viewport for visibility.                                                                    |
| `rootMargin?`   | `string`                      | `'0px'`                | Margin around the root, as in CSS (e.g. `'100px 0px'`), growing or shrinking the area counted as visible.                   |
| `scrollMargin?` | `string`                      |                        | Margin applied to scrolling containers between the target and the root, as in CSS. Only passed to browsers that support it. |
| `threshold?`    | `number \| number[]`          | `0`                    | Visible ratio, or list of ratios, from 0 to 1 at which the callback fires.                                                  |
| `once?`         | `boolean`                     | `false`                | Stops observing after the first intersecting entry.                                                                         |
| `disabled?`     | `boolean`                     | `false`                | Skips the attachment when true. Read when the element mounts.                                                               |

### Attachment<T extends EventTarget = Element>

A function run when an element mounts, returning an optional cleanup run when it unmounts.

Structurally identical to Svelte's `Attachment`, so every core attachment can be used with
`{@attach}` directly and called by hand from plain DOM code such as an Astro controller.

```ts
type Attachment<T extends EventTarget = Element> = (element: T) => void | (() => void);
```

## Examples

### Visibility in a scroller

```svelte
<script lang="ts">
	import { observeIntersection } from '@tosic/uikit-svelte/attachments';

	let ratio = $state(0);
	let seen = $state(false);
</script>

<div class="stack">
	<!-- A scrollable region must be reachable by keyboard. -->
	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<div class="viewport" role="region" aria-label="Scrollable area" tabindex="0">
		<p class="spacer">Scroll down</p>
		<div
			class="target"
			{@attach observeIntersection(({ ratio: next }) => (ratio = next), {
				threshold: [0, 0.25, 0.5, 0.75, 1]
			})}
		>
			Target
		</div>
		<p class="spacer">…</p>
		<div
			class="target"
			{@attach observeIntersection(
				({ intersecting }) => {
					if (intersecting) seen = true;
				},
				{ once: true }
			)}
		>
			Lazy target
		</div>
	</div>
	<output>
		Target {Math.round(ratio * 100)}% visible · lazy target {seen ? 'loaded' : 'waiting'}
	</output>
</div>
```
