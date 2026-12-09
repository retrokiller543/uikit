# @tosic/uikit-svelte

Headless Svelte 5 components rendering the contract's markup, plus the structural stylesheet.

## Documentation

The full API documentation ships inside this package, in [`docs/`](./docs/README.md). Once
installed it is at `node_modules/@tosic/uikit-svelte/docs/`: no Storybook, repository checkout or
network access is needed to read it.

- [`docs/README.md`](./docs/README.md): start here. The import paths, and every public export with
  the page that documents it.
- `docs/attachments/<Name>.md`: one page per attachment, with its signatures, option and controller
  tables, the types they use, and examples.
- `docs/components/<Name>.md`: one page per component, with its description, props table, the
  types they use, and examples.
- `docs/reference/`: the exports no example page covers.

The pages are generated from this package's TypeScript declarations and its Storybook stories, so
they describe the published code.
