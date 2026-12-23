# storybook-themes

The test themes of the kit and the toolbar that switches them, used by every
`apps/<framework>-storybook`. A preview passes `globalTypes` and `initialGlobals` from
`@uikit-apps/storybook-themes/toolbar` on, calls `applyTheme(context.globals)` in a decorator and
imports `preview.css`.

It also holds what the apps would otherwise repeat: the preview `parameters` (`/parameters`), the
`chromium` browser set-up of their Vitest configs (`/chromium`) and `pascalCase`, which names a
component's stories file (`/names`).

The kit ships no look, so Storybook loads a local test theme. The toolbar has three globals:

- **Theme**: `minimal` (default), `upwell`, or `none` (the kit's structural CSS only).
- **Scheme**: `light` or `dark`, set as `color-scheme` on the document.
- **Palette**: upwell's `deepwater`, `opensea` or `kelp`; only upwell reads it.

`minimal` is the bare minimum to see a component: system font and colours, one accent, 1px borders,
visible states. `upwell` is translated from upwell's design system for manual testing: `tokens.css`
is copied verbatim from it. Each theme styles the kit's `data-ui-*` hooks in its own cascade layer,
above `uikit-structure`.

`themes.ts` imports each theme's `index.css` with `?inline` and keeps exactly one
`<style data-storybook-theme>` in `<head>`, so themes never both apply and switching needs no
reload. `none` removes it.

A theme here must never need `!important` or structural overrides. If something is awkward to
style, the component's contract is wrong: fix the component.
