# Agent rules

## Headless

Components ship behaviour, accessibility and markup, never a look. Each component marks its root
with `data-ui-<component>` and its parts with `data-ui-<component>-<part>`, and puts its state in
plain `data-*` attributes (`data-variant`, `data-orientation`, …). All of them are listed in the
component's `contract/components/<component>.json`, and its tests call `expectContract` so the
markup can't drift from it; themes style those attributes. A component sets no class of its own:
`class` belongs to the consumer and reaches the root element with the other attributes.

The only CSS a package ships is structural: what the behaviour needs to work (positioning of a
floating layer, hidden-until-ready, scroll containment, panel sizes, visually-hidden text). It lives
in the `uikit-structure` cascade layer, below every theme layer, and contains no colour, spacing,
typography, radius, shadow or timing values. A missing theme must leave a component usable, not
pretty.

## Ship cost

Apps pay only for what they import, and that cost stays small. Core and svelte have no runtime
dependencies; third-party code is an optional peer behind its own subpath. Keep everything
tree-shakable (`sideEffects: false`, no module-level work, one subpath per component) and keep each
component's structural CSS in its own file. `scripts/size.mjs` enforces a per-entry budget; a change
that raises a budget explains why in its PR.

## Collection component authoring

A component that owns a collection supports the first two authoring levels; the third is added only
where it is needed:

1. Data-driven defaults: a collection prop produces the complete standard UI.
2. Data-driven templates: the same collection remains the source of truth while typed snippets customize presentation.
3. Manual composition: compound child components provide maximum structural and presentation control.

Levels 1 and 2 cover most apps, so build those. Add level 3 only for a concrete need that they
cannot express, filed as an issue first: discovering children at runtime (registration, DOM order,
identity, SSR) costs bytes and tests in every consumer. Keep internals ready for it instead: drive
the behaviour (keyboard, selection, identity, ARIA wiring) from the collection model rather than
from the data prop, so that adding level 3 later is glue that feeds the same model and changes no
existing API.

When level 3 exists, data-driven and manual composition modes must be mutually exclusive in the public prop type. Template snippets customize rendering, not collection ownership, identity, accessibility, keyboard behavior, or lifecycle. Manual composition may control structure but must still use the component's semantic children so the UI kit retains those invariants.

Use the shared authoring types from `packages/svelte/src/lib/authoring.ts` rather than recreating the exclusivity union in each component. Prefer conventional names: `items` or `options` for data, a singular `item` or `option` snippet for rendering, and `children` for manual composition.

Do not force this pattern onto singular primitives where a collection has no natural meaning.

## Storybook

Each framework has its own Storybook app, `apps/<framework>-storybook` (`svelte-storybook` and
`astro-storybook` now, more later), because a Storybook instance runs one framework. They load the
same test themes from `apps/storybook-themes`; the Svelte one composes the others through Storybook
`refs`, so review happens in one sidebar.

Keep each public component in its own stories file, `*.stories.svelte` under
`apps/svelte-storybook`. Write story markup directly in that file so Docs source shows the real
component API and so stories exercise the component without an extra wrapper. Do not create shared
showcase stories that merge unrelated components, and do not hide examples in separate
`*Demo.svelte` components unless a framework limitation makes an inline story impossible.

Astro has such a limitation: its stories are TypeScript, `*.stories.ts` under `apps/astro-storybook`,
and cannot hold Astro markup. A story that `args` can express uses `args`; any other is an example
`.astro` file in a folder named after the component, with its source shown in Docs.

## Generated API documentation

The Svelte package's API docs live in `packages/svelte/docs/` and ship in the npm package. Storybook
writes the story pages (examples) and a TypeScript-checker pass adds the API reference: signatures,
option and type tables, and a reference page for every export no story covers and for each entry in
`REFERENCE_ENTRIES` (`/collection`), which component pages link to. Regenerate them with `just docs`
after changing a story, a component or attachment, or a public type. Never hand-edit files in that
directory. `just check` fails when the docs are stale or when a documented declaration or member has
no description.

The Astro package's API pages are not generated yet: its documentation is `packages/astro/README.md`
and the comment at the top of each component.

`pnpm install` points `core.hooksPath` at `.githooks` (or run `just hooks`); its pre-commit hook
runs `just docs` and stages `packages/svelte/docs` whenever a commit touches a docs input. It refuses a
commit whose docs inputs have unstaged changes, and a path-limited commit (`-o`, or paths after `--`) that
touches one; stage with `git add` and commit without a pathspec.

Public component prose and examples belong in the component's `@component` comment. Public prop and
attachment option descriptions belong on their TypeScript declarations (`@default` for defaults), so
the generated docs are complete enough that a consumer never reads the source. `docs/` is
harness-neutral package documentation, not an agent-specific command or prompt.

The docs ship in the npm package so agents can find them in `node_modules` without being told:
`packages/svelte/README.md` points at `docs/`, and every page must read correctly without the
repository or Storybook at hand.

## Workflow

- Tools come from `mise.toml`; installs go through pnpm, shared versions through the catalog in
  `pnpm-workspace.yaml`.
- Run `just check test` before calling a change done; CI runs the same recipes.
- The default branch is `master`.
