# svelte-storybook

Stories for the Svelte package's public API, one `*.stories.svelte` file per component or
attachment, written with the Svelte CSF built into Storybook 11's Svelte framework. Each framework
gets its own `apps/<framework>-storybook`; see the Storybook section of `AGENTS.md`.

```sh
pnpm --filter @uikit-apps/svelte-storybook dev    # http://localhost:6006
pnpm --filter @uikit-apps/svelte-storybook build  # static site in dist/
```

## Themes

The kit ships no look, so Storybook loads a local test theme. `themes/upwell` is translated from
upwell's design system: `tokens.css` is copied verbatim from it, and the other files style the
kit's `data-ui-*` hooks in the `upwell` cascade layer, which sits above `uikit-structure`. The
toolbar's Theme menu switches the `data-theme` palette.

A theme here must never need `!important` or structural overrides. If something is awkward to
style, the component's contract is wrong: fix the component.

`stories/stories.test.ts` indexes every stories file, so a story Storybook can't load fails
`just test` without building the whole site.
