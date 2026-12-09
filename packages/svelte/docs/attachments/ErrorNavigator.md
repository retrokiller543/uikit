# ErrorNavigator

<!-- Generated from this package's TypeScript declarations and Storybook stories. Do not edit by hand. -->

The exports documented here come from `@tosic/uikit-svelte/attachments`.

## API

### createErrorNavigator

Creates a controller for jumping from a form's validation summary to the invalid fields.

Attach `summary` to the summary element, then call `focusSummary()` after a failed submit and
`navigate(id)` when a summary link is activated. `navigate` looks the id up in the document,
scrolls the element into view and focuses it, or, when it is not itself focusable, its first
visible enabled interactive descendant (a `<label>` resolves to its `for` control; a
`[data-ui-field]` ancestor is searched as a last resort). A non-focusable target receives a
temporary `tabindex="-1"` that is removed on blur. Both methods return a boolean and never throw
when nothing can be focused, so they are safe to call before mount or during SSR.

```ts
function createErrorNavigator(options?: ErrorNavigatorOptions): ErrorNavigator;
```

### ErrorNavigatorOptions

Options for `createErrorNavigator`. They are passed to `scrollIntoView` and read once.

| Option            | Type                    | Default     | Description                                                       |
| ----------------- | ----------------------- | ----------- | ----------------------------------------------------------------- |
| `scrollBehavior?` | `ScrollBehavior`        | `'auto'`    | Scroll animation used when revealing the summary or a target.     |
| `scrollBlock?`    | `ScrollLogicalPosition` | `'nearest'` | Vertical alignment used when revealing the summary or a target.   |
| `scrollInline?`   | `ScrollLogicalPosition` | `'nearest'` | Horizontal alignment used when revealing the summary or a target. |

### ErrorNavigator

Controller returned by `createErrorNavigator`.

| Member         | Type                            | Default | Description                                                                                                                                                                               |
| -------------- | ------------------------------- | ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `summary`      | `Attachment<HTMLElement>`       |         | Attach to the validation summary element.                                                                                                                                                 |
| `focusSummary` | `() => boolean`                 |         | Scrolls to and focuses the attached summary. Returns false when it is unavailable, disconnected, hidden, or cannot acquire focus.                                                         |
| `navigate`     | `(targetId: string) => boolean` |         | Scrolls to a target and focuses it or its nearest interactive control. Returns false when the target is unavailable, disconnected, hidden, effectively disabled, or cannot acquire focus. |

### Attachment<T extends EventTarget = Element>

A function run when an element mounts, returning an optional cleanup run when it unmounts.

Structurally identical to Svelte's `Attachment`, so every core attachment can be used with
`{@attach}` directly and called by hand from plain DOM code such as an Astro controller.

```ts
type Attachment<T extends EventTarget = Element> = (element: T) => void | (() => void);
```

## Examples

### Validation summary

```svelte
<script lang="ts">
	import { createErrorNavigator } from '@tosic/uikit-svelte/attachments';

	const errors = [
		{ id: 'iban', message: 'Enter an IBAN' },
		{ id: 'amount', message: 'Amount must be more than zero' }
	];
	const navigator = createErrorNavigator({ scrollBehavior: 'smooth', scrollBlock: 'center' });
	let submitted = $state(false);
	function submit(event: SubmitEvent) {
		event.preventDefault();
		submitted = true;
		// Wait for the summary to render before moving focus to it.
		queueMicrotask(() => navigator.focusSummary());
	}
</script>

<form novalidate onsubmit={submit}>
	{#if submitted}
		<div class="summary" role="alert" tabindex="-1" {@attach navigator.summary}>
			<strong>Fix {errors.length} problems</strong>
			<ul>
				{#each errors as error (error.id)}
					<li>
						<a
							href="#{error.id}"
							onclick={(event) => {
								event.preventDefault();
								navigator.navigate(error.id);
							}}
						>
							{error.message}
						</a>
					</li>
				{/each}
			</ul>
		</div>
	{/if}
	<label>IBAN <input id="iban" aria-invalid={submitted} /></label>
	<label>Amount <input id="amount" type="number" aria-invalid={submitted} /></label>
	<button type="submit">Send payment</button>
</form>
```
