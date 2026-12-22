# uikit

A headless UI kit shared by Svelte, Astro and gpui apps. Components ship behaviour, accessibility
and markup; themes, made from a design system, own the whole look.

## Layout

```
contract/            class names, state attributes and token names every theme styles
packages/
  contract/          @tosic/uikit-contract  TS types generated from contract/
  core/              @tosic/uikit-core      framework-free behaviour
  svelte/            @tosic/uikit-svelte    headless Svelte components + structural CSS
  astro/             @tosic/uikit-astro     Astro components
  theme/             @tosic/uikit-theme     design system -> theme CSS
  vite-plugin/       @tosic/uikit-vite      Vite wrapper around theme/
crates/
  uikit-theme/       tosic-uikit-theme      design system -> Rust theme, for build.rs
  uikit-gpui/        tosic-uikit-gpui       gpui components + theme glue
apps/
  svelte-storybook/  Svelte stories
  astro-storybook/   Astro stories
  storybook-themes/  test themes and toolbar both Storybooks use
  astro-playground/
  gpui-gallery/
```

## Working on it

Tools are pinned by `mise.toml`; `mise install` sets them up. pnpm owns installs.

```sh
just install   # pnpm install
just check     # type checks, rustfmt, clippy
just test      # every test suite
just build
just hooks   # pre-commit hook that regenerates the API docs (pnpm install sets it up too)
```
