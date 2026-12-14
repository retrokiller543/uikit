# Reference: @tosic/uikit-svelte/data-view

<!-- Generated from this package's TypeScript declarations and Storybook stories. Do not edit by hand. -->

The exports documented here come from `@tosic/uikit-svelte/data-view`.

## API

### CollectionStatus

Where a collection is in loading its result.

```ts
type CollectionStatus = 'idle' | 'loading' | 'ready' | 'refreshing' | 'error';
```

### DataViewStatus

The statuses a DataView shows as `data-status`.

```ts
type DataViewStatus = CollectionStatus;
```
