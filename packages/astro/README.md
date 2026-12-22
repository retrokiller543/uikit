# @tosic/uikit-astro

Headless Astro components rendering the contract's markup: static HTML first, with small scripts
where they make a component better. They look like nothing until a theme styles them, and one theme
styles these and the Svelte components.

Needs Astro 7.5.3 or later. Every component has its own import path; there is no root entry.

```astro
---
import { Badge } from '@tosic/uikit-astro/badge';
---

<Badge variant="success">Reconciled</Badge>
```

## Adding a component

Copy `src/components/badge/`. A component `<name>` (kebab-case, as in `contract/components/`) needs:

1. `src/components/<name>/`
   - `<Name>.astro`: an `@component` comment, the props, the content checks and the markup.
   - `types.ts`: the props, from `HTMLAttributes` and the shared types in `@tosic/uikit-core/markup`.
   - `index.ts`: exports the component and its public types.
   - `<Name>.test.ts`: renders it with `render` and checks it with `expectContract`.
   - `<Name>.types.astro`: correct uses, and wrong ones marked `@ts-expect-error`.
   - `<name>.css`, only for structural rules, imported in the frontmatter of `<Name>.astro`.
2. An entry in `exports` of `package.json`.
3. A page `src/pages/<name>.astro` in `apps/astro-playground`, and a use on its `index.astro`.

The helpers in `src/internal/` cover what every component shares:

| Helper                          | Use it for                                                              |
| ------------------------------- | ----------------------------------------------------------------------- |
| `attributes(rest, own)`         | the root's attributes: the consumer's, overridden by the component's    |
| `requireContent`, `hasContent`  | content given as a slot, or as a prop or a slot of the same name        |
| `uid(Astro.request, name)`      | ids that connect elements, when the consumer gives none                 |
| `enhance(selector, attachment)` | running a core attachment from a `<script>`, also on markup added later |

Code that needs a browser is tested in `*.browser.test.ts`, which runs in Chromium. Other tests run
in Node.
