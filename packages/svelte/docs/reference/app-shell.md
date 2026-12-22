# Reference: @tosic/uikit-svelte/app-shell

<!-- Generated from this package's TypeScript declarations and Storybook stories. Do not edit by hand. -->

The exports documented here come from `@tosic/uikit-svelte/app-shell`.

## API

### AppShellErrorCode

Why an AppShell rejected its definition, its markup or a call.

```ts
type AppShellErrorCode =
	| 'unknown-main'
	| 'invalid-modes'
	| 'undeclared-mode'
	| 'no-edges'
	| 'duplicate-area'
	| 'undeclared-area'
	| 'invalid-default-open'
	| 'missing-mode'
	| 'outside-root'
	| 'outside-region'
	| 'unknown-region'
	| 'duplicate-region'
	| 'missing-region'
	| 'missing-area'
	| 'missing-edge'
	| 'missing-label'
	| 'not-openable';
```

### AppShellError

The error every part of an AppShell throws. It carries a stable code.

```ts
new AppShellError(code: AppShellErrorCode, message: string): AppShellError;
```

| Member | Type                | Default | Description               |
| ------ | ------------------- | ------- | ------------------------- |
| `code` | `AppShellErrorCode` |         | The reason for the error. |
