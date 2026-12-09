# Textarea

<!-- Generated from this package's TypeScript declarations and Storybook stories. Do not edit by hand. -->

The exports documented here come from `@tosic/uikit-svelte/textarea`.

## API

### Textarea

A native `<textarea>` that keeps every attribute, handler, attachment and the browser's form
submission, and adds `bind:value`. Inside a Field, spread the `control` props last.

The component ships no CSS. A theme styles `[data-ui-textarea]`.

**Example**

```svelte
<Textarea name="notes" rows={4} bind:value={notes} />
```

**Props:** `TextareaProps`

### TextareaProps

Props of `Textarea`. Other attributes, `class` included, go to the `<textarea>`.

| Member          | Type     | Default | Description                                                                       |
| --------------- | -------- | ------- | --------------------------------------------------------------------------------- |
| `value?`        | `string` |         | Current value. Bind with `bind:value`.                                            |
| `defaultValue?` | `string` |         | Initial value of an unbound textarea, and the value a native form reset restores. |

Also takes every `HTMLTextareaAttributes` member except `children`, `value`, `defaultValue`, `defaultvalue`.

## Examples

### Default

```svelte
<script>
	import { Textarea } from '@tosic/uikit-svelte/textarea';
</script>

<div class="width">
	<Textarea name="notes" rows={4} placeholder="Add reconciliation notes" aria-label="Notes" />
</div>
```
