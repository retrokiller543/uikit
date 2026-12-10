# svelte-storybook

Stories for the Svelte package's public API, one `*.stories.svelte` file per component or
attachment, written with the Svelte CSF built into Storybook 11's Svelte framework. Each framework
gets its own `apps/<framework>-storybook`; see the Storybook section of `AGENTS.md`.

```sh
pnpm --filter @uikit-apps/svelte-storybook dev    # http://localhost:6006
pnpm --filter @uikit-apps/svelte-storybook build  # static site in dist/
```

## Themes

The kit ships no look, so Storybook loads a local test theme. The toolbar has three globals:

- **Theme**: `minimal` (default), `upwell`, or `none` (the kit's structural CSS only).
- **Scheme**: `light` or `dark`, set as `color-scheme` on the document.
- **Palette**: upwell's `deepwater`, `opensea` or `kelp`; only upwell reads it.

`themes/minimal` is the bare minimum to see a component: system font and colours, one accent, 1px
borders, visible states. `themes/upwell` is translated from upwell's design system for manual
testing: `tokens.css` is copied verbatim from it. Each theme styles the kit's `data-ui-*` hooks in
its own cascade layer, above `uikit-structure`.

`.storybook/themes.ts` imports each theme's `index.css` with `?inline` and keeps exactly one
`<style data-storybook-theme>` in `<head>`, so themes never both apply and switching needs no
reload. `none` removes it.

A theme here must never need `!important` or structural overrides. If something is awkward to
style, the component's contract is wrong: fix the component.

`stories/stories.test.ts` indexes every stories file, so a story Storybook can't load fails
`just test` without building the whole site.

Every story also runs as a test: `vitest.config.ts` has a `node` project for the script and index
tests and a `storybook` project that renders each story in headless chromium through
`@storybook/addon-vitest`. `preview.ts` sets `parameters.a11y.test` to `'error'`, so an axe
violation fails the story and `just test`. Disable a single rule for a single story with
`parameters: { a11y: { config: { rules: [{ id, enabled: false }] } } }` and a comment naming why.

## Docs

`pnpm --filter @uikit-apps/svelte-storybook run docs` (`just docs`) writes the Svelte package's API
documentation to `packages/svelte/docs/`. For each stories file it takes the Markdown from
`storybook tools docs show`, and the `scripts/docs` generator adds an API section from the
TypeScript checker (signatures, option tables, reachable types). Exports that no stories file
covers get `reference/` pages, and `README.md` indexes every public export. `check` runs
`node scripts/docs/main.ts --check`, which fails when the generated files are stale. `just check`
fails when the docs are stale or when a documented declaration or member has no description.
Missing descriptions are listed on stderr; `--strict` turns them into a failure.
