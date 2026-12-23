# astro-storybook

Stories for the Astro package, one `*.stories.ts` file per component, on the community framework
`@storybook-astro/framework`. `@storybook/builder-vite` must have the same version as `storybook`.

```sh
just storybook-astro                             # http://localhost:6007
pnpm --filter @uikit-apps/astro-storybook build  # static site in dist/
```

The Svelte Storybook shows these stories in its sidebar when this one is already running as it
starts. The themes and the toolbar come from `apps/storybook-themes`.

## Adding stories

Copy `stories/components/Badge.stories.ts`. The file is named after the component's subpath in
PascalCase, and imports the component from `@tosic/uikit-astro/<name>`.

- **`args`** when props and slots given as text or HTML are enough, as in Badge's `Neutral`. The
  framework removes attributes such as `data-*` from HTML in slots.
- **An example file** for everything else, such as several components, components in slots, functions
  as children or layout around the component. Write it in `stories/components/<name>/`, render it with
  `render: () => ({ component: Example })`, and show its `?raw` import as the story's source. When the
  example has files of its own, such as templates, show them all with `exampleSource`. Returning
  the component itself does not work: `storybook build` then renders the meta's component instead.

Set `component` in the meta only: `storybook build` leaves out stories that override it.

Each story renders as its own request, so generated ids start over in each. On a Docs page, which
shows all stories of a component, two stories can therefore have the same id; give the elements an
explicit `id` where that matters.

A Docs page shows the first story of the file on top and lists only the others below it
(`.storybook/DocsPage.mdx`), so that no story, and no id or form control name, appears twice.

## Tests

Every story runs in headless chromium with axe set to `error`. Disable a single rule for a single
story with `parameters: { a11y: { config: { rules: [{ id, enabled: false }] } } }` and a comment
naming why.

`stories/stories.test.ts` builds the Storybook and checks that every subpath of the package has a
stories file and that the build rendered every story. The framework only warns about a story it
cannot render at build time, or says nothing.

## Workarounds

- `.storybook/indexer.ts` gives the index the `.astro` file behind each component. The framework
  leaves out stories whose component is imported from a package entry.
- `.storybook/source.ts` corrects the import in generated snippets.
- `.storybook/preview-head.html` defines `crypto.randomUUID`, which the framework calls and browsers
  offer only on HTTPS and localhost.
- `security` in `.storybook/main.ts` turns on `insecureRemoteIframeEmbed` and
  `insecureIframeMessaging`, so the Svelte Storybook opened from another computer can show these
  stories. The cost: while this dev server runs, any website open in your browser can show and
  message it.
