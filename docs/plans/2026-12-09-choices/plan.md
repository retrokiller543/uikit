# Port the choice components

**Branch:** port/choices-groups

## Goal

Port row 8 of `docs/plans/2026-12-09-headless-port/plan.md` (`port/choices`) from uikit-old
(`retrokiller543/uikit-old` @ d049a69, local clone in
`/tmp/claude-1000/s/873246964023/scratchpad/uikit-old`) as headless Svelte components:
RadioGroup, CheckboxGroup, ToggleGroup, and OptionCard (merged from ChoiceCard and SelectableCard).
They are the kit's first collection components, so they also set the pattern for the collection
authoring rule in AGENTS.md: levels 1 and 2 now, level 3 later as glue.

It lands as a stack of three PRs (code lines exclude tests, docs and lockfiles):

| Layer | Branch                      | Components                |
| ----- | --------------------------- | ------------------------- |
| 1     | `port/choices-groups`       | RadioGroup, CheckboxGroup |
| 2     | `port/choices-toggle-group` | ToggleGroup               |
| 3     | `port/choices-option-card`  | OptionCard                |

The layers share no code, so all three are built in parallel from `master` and restacked before
the PRs open.

## Acceptance criteria

- Each component is exported from its own subpath (`@tosic/uikit-svelte/radio-group`,
  `/checkbox-group`, `/toggle-group`, `/option-card`) and from the package root, with a size
  budget in `size-budget.json`.
- Everything the primitives plan required still holds: `data-ui-*` parts and `data-*` state listed
  in a contract file and checked with `expectContract`; no `<style>` block; structural CSS only
  where behaviour needs it; the consumer's `class` reaches the root; inline stories that pass the
  a11y tests; upwell theme rules; complete generated docs.
- The groups are data-driven only: `options` produces the full UI and an optional `option` snippet
  customizes each option's content. There is no `children` mode and no exported item component.
- Native semantics carry the behaviour: RadioGroup and CheckboxGroup are a `<fieldset>` with a
  `<legend>` and native inputs (browser arrow keys, form submission, `required`); ToggleGroup is a
  `role="group"` of native `<button aria-pressed>`; OptionCard is a native radio or checkbox.
- Form reset restores the default selection, with a test per component.
- `just check test` passes on every layer.

## Approach

**Authoring (AGENTS.md, collection authoring).** Levels 1 and 2 only. Use
`DataDrivenAuthoring` from `packages/svelte/src/lib/authoring.ts` without the `children` mode
(the type already forbids `children`). Names: `options` for the data, singular `option` snippet
receiving `(option, state)` with `state` from `SelectableItemState` (`selected`, `disabled`).
The snippet customizes the option's label content only: the input, its `name`, `value`, ids,
`aria-describedby` and keyboard behaviour stay the component's.

**Ready for level 3 without building it.** Each group keeps its selection logic in a small group
model (value, `isSelected(value)`, `select(value, event)`, `disabled`, `name`, `form`) and renders
every option through one internal, non-exported item component that reads the model, not the
`options` array. Adding compound children later means exporting that item and putting the model in
context; no public API changes. Do not add context or registration now.

**Option identity.** Options are keyed by `value` in `{#each}`; Svelte already rejects duplicate
keys. No extra runtime validation beyond rejecting an empty `value` where uikit-old did.

**RadioGroup / CheckboxGroup** (port from `RadioGroup/`, `CheckboxGroup/`, dropping
`RadioGroupOption`/`CheckboxGroupOption` as public components, context and `validate.ts`):

- Root `<fieldset data-ui-radio-group>` with a required `legend: SnippetOrLabel`
  (`packages/svelte/src/lib/utils`), parts for the legend, option list, each option, its input,
  label and description.
- `name` defaults to a generated `$props.id()` value; `form`, `required`, `disabled`.
- `value` bindable (`string | undefined` for radio, `readonly string[]` for checkbox) or
  `defaultValue`, mutually exclusive in the types like Toggle's `pressed`/`defaultPressed`.
- `onvaluechange(value, event)` as in uikit-old.
- Option `description` is a sibling referenced by `aria-describedby`, not inside the label (same as
  Checkbox in the primitives).
- Reset: follow the approach Input took in the primitives forms layer (a reset listener on the
  owning form that re-reads the inputs after the browser's reset), unless native binds cover it;
  prove it with a test either way.

**ToggleGroup** (port from `ToggleGroup/`, dropping `ToggleGroupItem` as a public component and
context):

- Root `<div role="group" data-ui-toggle-group>` named through the shared `AccessibleName` type
  (`packages/svelte/src/lib/utils/accessible-name.ts`).
- `type: 'single' | 'multiple'` discriminates the value: single is `string | undefined` with
  optional `required` (pressing the selected item doesn't clear it); multiple is
  `readonly string[]`. Bindable `value` or `defaultValue`.
- Items are native `<button type="button" aria-pressed>`, each its own tab stop (no roving focus,
  as uikit-old). Option `data` is preserved for typed templates and callbacks.
- `onvaluechange(change)` with `value`, `previousValue`, `option` and `source`
  (`'pointer' | 'keyboard'`), matching Toggle's `ToggleChange`.
- `size`, `segmented`, `fullWidth` stay as `data-*` attributes; the look is the theme's.

**OptionCard** (merge `ChoiceCard/` and `SelectableCard/`):

- A single native choice presented as a card: `type: 'radio' | 'checkbox'`,
  `selectionTarget: 'surface' | 'control'` (default `'surface'`), `label` (names the input, no
  interactive descendants), `media`, `header`, `body`, `footer`, `actions` (interactive content
  outside the label), `disabledReason`, `variant`, `size`.
- Reuse Card's parts (`CardHeader`, `CardBody`, `CardFooter` from `components/card`) for the
  sections. In surface mode the native input stretches over the card like Card's link mode, with
  `actions` layered above it; that positioning is structural CSS in `option-card.css`.
- Bindable `selected` or `defaultSelected`; radio cards that share a `name` keep browser arrow
  keys. The consumer groups them (a `<fieldset>`); OptionCard does not become a group.

## Rules check

- AGENTS.md headless: parts and state in `contract/components/*.json`, checked by `expectContract`;
  structural CSS only (OptionCard's stretched input), in `@layer uikit-structure`.
- AGENTS.md ship cost: one subpath each, no module-level work, budgets set by hand at measured
  × 1.05 rounded up to tens, never `--update`.
- AGENTS.md collection authoring: levels 1 and 2, internal item component and group model ready
  for level 3, no `children`.
- AGENTS.md Storybook: one inline stories file each, `Components/<Name>`.
- AGENTS.md generated docs: `@component` comment, every member described, `@default` for defaults;
  `just docs` after changes.
- Files at most ~400 lines; PRs about 500–1000 code lines.

## Files to touch

- `packages/svelte/src/lib/components/{radio-group,checkbox-group,toggle-group,option-card}/`
  (component, internal item, `types.ts`, `index.ts`, tests, test hosts; `option-card.css`)
- `contract/components/{radio-group,checkbox-group,toggle-group,option-card}.json`
- `apps/svelte-storybook/stories/components/{RadioGroup,CheckboxGroup,ToggleGroup,OptionCard}.stories.svelte`
- `apps/svelte-storybook/themes/upwell/{radio-group,checkbox-group,toggle-group,option-card}.css`
  and `index.css`
- Shared lists: `packages/svelte/package.json` (exports and publishConfig.exports),
  `packages/svelte/src/lib/index.ts`, `size-budget.json`, generated `packages/svelte/docs/`

## Open questions

None.

## Tasks

- [x] **T1 — RadioGroup and CheckboxGroup** (headless, ship cost, collection authoring) — branch
      `port/choices-groups`; files: `components/{radio-group,checkbox-group}/*`, their contracts,
      stories, theme files, shared lists; reuse: Checkbox (description wiring, change event type),
      Input (reset handling), `DataDrivenAuthoring`, `SelectableItemState`, `SnippetOrLabel`;
      done when: arrow keys move between radios natively, values submit with the form, `required`
      works, reset restores `defaultValue`, the `option` snippet renders custom content without
      changing the input or its name, and `just check test` passes.
- [x] **T2 — ToggleGroup** (headless, ship cost, collection authoring) — branch
      `port/choices-toggle-group`; files: `components/toggle-group/*`, contract, stories, theme,
      shared lists; reuse: Toggle (`ToggleChange`, source detection), `AccessibleName`,
      `DataDrivenAuthoring`; done when: single and multiple selection, `required` single,
      bindable and default values, `aria-pressed` per item, typed `data` reaches the snippet and
      callback, and `just check test` passes.
- [x] **T3 — OptionCard** (headless, ship cost) — branch `port/choices-option-card`; files:
      `components/option-card/*` including `option-card.css`, contract, stories, theme, shared
      lists; reuse: Card parts and its link-mode stacking, Checkbox (reset, change event);
      done when: radio and checkbox cards, surface and control targets, `actions` clickable above
      a surface input, disabled reason referenced by `aria-describedby`, reset restores
      `defaultSelected`, and `just check test` passes.
- [ ] **Review** — `workflow:review` passes on each layer.

## Deviations

- T1: a required CheckboxGroup means at least one option is checked: each input is `required`
  only while nothing is checked. uikit-old made every checkbox required, which forced all of them.
- T1: one upwell theme file, `choice-group.css`, styles both groups.
- T1 review: CheckboxGroup has no generated `name`; without one it submits nothing, like Checkbox
  and native checkboxes. RadioGroup keeps its generated name, which grouping needs. How a required
  CheckboxGroup should be announced is open in #34.
