# Port the primitives

**Branch:** port/primitives-status

## Goal

Port row 7 of `docs/plans/2026-12-09-headless-port/plan.md` (`port/primitives`) from uikit-old
(`retrokiller543/uikit-old` @ d049a69) as headless Svelte components: Separator (from Divider),
Spinner, Badge, Meter, ProgressBar, Button, Toggle, Card (merged with CardLink), Field with Input,
Textarea, Checkbox and Switch. They are the kit's first components, so this plan also fixes the
pattern every later component follows: how parts are marked, how the contract lists them, and how a
component's subpath, structural CSS, tests, stories, theme and docs fit together.

It lands as a stack of three PRs, each about 500–1000 code lines (tests, docs and lockfiles
excluded):

| Layer | Branch                    | Components                                                               |
| ----- | ------------------------- | ------------------------------------------------------------------------ |
| 1     | `port/primitives-status`  | contract format and check, Separator, Spinner, Badge, Meter, ProgressBar |
| 2     | `port/primitives-actions` | Button, Toggle, Card (with link mode)                                    |
| 3     | `port/primitives-forms`   | Field, Input, Textarea, Checkbox, Switch                                 |

## Acceptance criteria

- Every component above is exported from its own subpath (`@tosic/uikit-svelte/button`, …) and
  from the package root, each with a size budget in `size-budget.json`.
- Markup uses `data-ui-*` part attributes and `data-*` state attributes only; no component sets a
  class of its own, and the consumer's `class` and other attributes reach the root element.
- Every part and state attribute a component renders is listed in its contract file, and a test
  fails when the rendered markup uses one that isn't.
- No `<style>` block in any component. Structural CSS exists only where behaviour needs it, in the
  component's own file inside `@layer uikit-structure`, with no colour, spacing, type, radius,
  shadow or timing.
- Look-ish props (`variant`, `size`, `shape`, …) stay and render as `data-*` attributes; their
  allowed values are listed in the contract. The package ships no look for them.
- Each component has tests (behaviour, accessibility semantics, contract), an inline stories file in
  `apps/svelte-storybook/stories/components/` whose stories pass the a11y test, upwell theme rules,
  and an `@component` comment plus prop descriptions so its generated docs page is complete.
- `just check test` passes on every layer.

## Approach

**Decided with the user (2026-12-09):**

- Parts are marked with attributes, matching what already ships (`data-ui-floating-layer`,
  `data-ui-draggable`, `data-ui-switch` in uikit-old): the root carries `data-ui-<component>`, a
  part carries `data-ui-<component>-<part>` (kebab-case, e.g. `data-ui-button-label`). State goes in
  plain `data-*` attributes (`data-variant`, `data-size`, `data-state`, `data-disabled`, …). The
  `class` prop belongs entirely to the consumer. AGENTS.md's "part classes" wording is updated to
  say this.
- Look-ish props stay. They render as `data-*` attributes whose values the contract lists, so every
  theme and every later framework shares the vocabulary.

**Contract.** `contract/README.md` describes a `classes.json` that was never written. Replace it
with one file per component, `contract/components/<kebab-name>.json`, so stacked PRs don't edit the
same file, validated by `contract/component.schema.json`:

```json
{
	"$schema": "../component.schema.json",
	"component": "Button",
	"root": "data-ui-button",
	"parts": { "label": "data-ui-button-label", "icon": "data-ui-button-icon" },
	"state": {
		"data-variant": ["primary", "secondary", "tertiary", "danger", "ghost"],
		"data-loading": "boolean"
	}
}
```

`state` values are an enum array, `"boolean"` (present or absent) or `"string"` (free text, e.g. an
id). A shared test helper, `expectContract(root, 'button')` in
`packages/svelte/src/lib/test/contract.ts`, walks the rendered subtree and fails on any
`data-ui-*` attribute not in `root`/`parts`, any state attribute not in `state`, or a state value
outside its enum. ARIA and native attributes are not checked. Each component test calls it for its
main renderings. TypeScript generation in `@tosic/uikit-contract` and the Rust side wait until a
consumer needs them; the README says so.

**Package layout per component** (pattern from `packages/svelte/src/lib/floating/`):

```
packages/svelte/src/lib/components/<name>/
  <Name>.svelte          markup and behaviour, `@component` comment
  types.ts               Props with a description (and @default) on every member
  index.ts               export { default as <Name> } and the public types
  <name>.css             only if behaviour needs structural CSS; imported by <Name>.svelte
  <Name>.svelte.test.ts  Vitest browser tests (test hosts as *Host.svelte, already excluded from files)
```

`package.json` gets `./<name>` in both `exports` and `publishConfig.exports`, the root
`src/lib/index.ts` re-exports `./components/<name>/index.js`, and `size-budget.json` gets the
measured size × 1.05 (rounded up) for each new export, edited by hand (`--update` rewrites unrelated
entries).

**Porting rule.** Start from the uikit-old component (`src/lib/components/<Name>/` in the clone at
`/tmp/claude-1000/s/873246964023/scratchpad/uikit-old`; re-clone at d049a69 if it's gone). Keep its
behaviour, ARIA and props; drop its `<style>` block, every `--ui-*` fallback and the `class="…"` it
sets itself. Rename its classes to `data-ui-*` parts. Use the shared `SnippetOrLabel` type from
`packages/svelte/src/lib/utils`. Icons: props that took uikit-old's `IconSnippet` take a plain
`Snippet` (there is no Icon component; icons are the app's). Collection rules in AGENTS.md don't
apply: none of these own a collection.

**Merges.** Separator replaces Divider. Card gets link mode from CardLink: an `href` prop renders
the card as a link the way CardLink did (the props type is a union, as Button's is), keeping
CardLink's markup and semantics. Field keeps its `control` snippet that receives the wiring props
(`id`, `aria-describedby`, `aria-errormessage`, `aria-invalid`, `required`, `disabled`); Input ports
with it, since Field's examples need a control.

**Theme and stories.** Each component gets `apps/svelte-storybook/themes/upwell/<name>.css`,
imported from `themes/upwell/index.css` with `layer(upwell)`, translated from the uikit-old
component's `<style>` block onto the variables in `themes/upwell/tokens.css`. No `!important`, no
structural overrides: if the theme can't style something cleanly, fix the component's markup. Each
component gets `apps/svelte-storybook/stories/components/<Name>.stories.svelte` with inline markup
(one story per meaningful state or variant, title `Components/<Name>`), which also feeds
`packages/svelte/docs/components/<Name>.md` through `just docs`.

**Order.** Layer 1 lands the contract format and the pattern with the simplest components. Layers 2
and 3 depend only on layer 1 and can be built in parallel worktrees; they're stacked in table
order and conflict only in the shared lists (`package.json` exports, root `index.ts`,
`size-budget.json`, `themes/upwell/index.css`), resolved by keeping both sides.

## Rules check

- AGENTS.md: headless — no `<style>`, no look in package CSS, parts and state as data attributes
  listed in `contract/`; AGENTS.md wording updated to match.
- AGENTS.md: ship cost — no new dependencies, one subpath per component, structural CSS per
  component and only when needed, budgets measured and added per export.
- AGENTS.md: collection authoring — not applicable; none of these own a collection.
- AGENTS.md: Storybook — one inline stories file per component, no Demo wrappers, a11y test passes.
- AGENTS.md: generated API docs — `@component` comment and described props; `just docs` run.
- AGENTS.md: workflow — `just check test` passes per layer.
- ~400 lines per file in every language, including tests and CSS.
- PR size ~500–1000 code lines per layer (up to 15% over is fine); count in each PR body.
- GitHub stacks: the three layers are one `gh stack`.

## Files to touch

- `contract/component.schema.json`, `contract/components/<name>.json`, `contract/README.md`
- `packages/svelte/src/lib/test/contract.ts`
- `packages/svelte/src/lib/components/<name>/…` (e.g. `separator/Separator.svelte`,
  `button/Button.svelte`, `field/Input.svelte`)
- `packages/svelte/src/lib/index.ts`, `packages/svelte/package.json`, `size-budget.json`
- `apps/svelte-storybook/stories/components/<Name>.stories.svelte`
- `apps/svelte-storybook/themes/upwell/<name>.css`, `apps/svelte-storybook/themes/upwell/index.css`
- `packages/svelte/docs/**` (generated)
- `AGENTS.md` (part-marker wording), `docs/plans/2026-12-09-headless-port/plan.md` (row 7 split
  into the three layers)

## Open questions

None. Decisions an implementer has to make on the way (e.g. whether a component needs any
structural CSS) are reported back, not guessed silently.

## Tasks

- [x] **T1 — Contract format, check helper and Separator** (headless, docs, Storybook) — files:
      `contract/component.schema.json`, `contract/components/separator.json`, `contract/README.md`,
      `packages/svelte/src/lib/test/contract.ts` (+ its own test), `components/separator/*`, root
      `index.ts`, `package.json`, `size-budget.json`, `stories/components/Separator.stories.svelte`,
      `themes/upwell/separator.css` + `index.css`, `AGENTS.md` wording, port plan row 7; reuse:
      uikit-old `Divider`, `floating/` layout; done when: Separator renders `role="separator"` (or is
      decorative with `aria-hidden` as uikit-old did) with `data-orientation`, `expectContract` passes
      for it and fails in its own test for an unlisted attribute and for a value outside an enum,
      `just docs` writes `docs/components/Separator.md`, `just check test` passes.
- [x] **T2 — Spinner, Badge, Meter, ProgressBar** (headless, ship cost, docs, Storybook) — depends
      on: T1; files: `components/{spinner,badge,meter,progress-bar}/*`, their contract files, stories,
      theme files, and the shared lists; reuse: T1's pattern, uikit-old components of the same names;
      done when: Meter and ProgressBar expose `role="meter"`/`role="progressbar"` with
      `aria-valuenow/min/max` (ProgressBar's indeterminate state omits `aria-valuenow`), Spinner has an
      accessible label, all pass `expectContract`, stories pass the a11y test, `just check test`
      passes. Layer 1 ends here: open the PR.
- [x] **T3 — Button, Toggle, Card** (headless, ship cost, docs, Storybook) — depends on: T1; branch
      `port/primitives-actions`; files: `components/{button,toggle,card}/*` (Card's header/body/footer
      parts as in uikit-old), contract files, stories, theme files, shared lists; reuse: uikit-old
      `Button`, `Toggle`, `Card`, `CardLink`; done when: Button renders `<button>` or, with `href`, `<a>`
      (types forbid `disabled`/`loading` on links); `loading` sets `aria-busy`, blocks activation and
      shows the spinner part; Toggle is a `<button aria-pressed>` with `pressed` bindable; Card with
      `href` renders as a link with CardLink's semantics; types tests cover the unions; all pass
      `expectContract`; `just check test` passes.
- [x] **T4 — Field, Input, Textarea, Checkbox, Switch** (headless, ship cost, docs, Storybook) —
      depends on: T1; branch `port/primitives-forms`; files: `components/{field,textarea,checkbox,switch}/*`
      (Input lives in `field/`), contract files, stories, theme files, shared lists; reuse: uikit-old
      components of the same names; done when: Field wires `id`, `aria-describedby` (description and
      errors), `aria-errormessage` and `aria-invalid` into its `control` snippet; Checkbox supports
      `indeterminate` and `bind:checked`; Switch is `role="switch"` and
      `bind:checked`; Textarea and Input accept the Field control props; native form submission works
      for Checkbox (and Switch if uikit-old supported it); all pass `expectContract`; `just check test`
      passes.
- [ ] **Review** — `workflow:review` passes on each layer before its PR opens.

## Deviations

- T2: Meter and ProgressBar render native `<meter>` and `<progress>` (as uikit-old did) instead of
  explicit `role` and `aria-value*` attributes; the native elements expose the same roles and values,
  and redundant ARIA on them is discouraged. The props types forbid `role` and `aria-value*`.
- T2: Spinner needs structural CSS (`spinner.css`, the visually hidden label); the other three ship
  none.
- Review (layer 1): ProgressBar re-creates its `<progress>` when switching between determinate and
  indeterminate (`{#key}`, +23 B, budget 390 → 420); removing `value` from a live element left it
  at 0%. Spinner treats `label=""` as decorative. The docs generator documents intersections that
  contain unions and `Omit<…>` aliases, checks their members for descriptions, and shows every
  story on a component page.
- Review (layer 2): a loading Button sets `aria-disabled` and swallows clicks instead of setting
  native `disabled`, so keyboard focus stays on it; Button types require a name (`label`,
  `aria-label` or `aria-labelledby`). Toggle labels stay constant across states (APG). In a linked
  Card only `actions` is clickable by pointer; the corner radius of the link is the theme's.
- Layer split: Card moved to its own layer, `port/primitives-card`, stacked between actions and
  forms, because Button, Toggle and Card together came to ~1160 code lines (Button and Toggle ~690,
  Card ~470).
- T4: Switch sets no `aria-checked`; ARIA in HTML forbids it on `input type=checkbox`, whose native
  checkedness already exposes the state.
