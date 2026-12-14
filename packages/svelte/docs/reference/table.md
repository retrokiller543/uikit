# Reference: @tosic/uikit-svelte/table

<!-- Generated from this package's TypeScript declarations and Storybook stories. Do not edit by hand. -->

The exports documented here come from `@tosic/uikit-svelte/table`.

## API

### CollectionStatus

Where a collection is in loading its result.

```ts
type CollectionStatus = 'idle' | 'loading' | 'ready' | 'refreshing' | 'error';
```

### TableStatus

The statuses a Table shows as `data-status`.

```ts
type TableStatus = CollectionStatus;
```
