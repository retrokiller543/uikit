# Headless SplitPane

**Branch:** port/split-pane

## Goal

Port SplitPane, from row 16 of `docs/plans/2026-12-09-headless-port/plan.md`, as a headless Svelte
component. The reference is uikit-old's PanelGroup (`retrokiller543/uikit-old` @ d049a69,
`src/lib/components/PanelGroup/`): two panes with a separator that the pointer and the keyboard move.

The port keeps those features and goes further where the owner chose to: any number of panes from a
`panes` list, limits in percent or pixels, and collapsible panes. The drag uses the kit's
`createDraggable`.

AppShell (#44) has its own plan. Its optional second layer can nest SplitPanes for IDE-style splits.

Dropped from uikit-old: the `PanelGroup` name, the `primary` and `secondary` snippets, `defaultSize`
(a pane's own `size` is its initial size), the pane id props, and the hand-written pointer handling.

## Acceptance criteria

- **Panes** (`@tosic/uikit-svelte/split-pane`):
  - `panes` holds `{ id, label, content?, size?, min?, max?, collapsible? }`, in order. Ids are
    strings, non-empty and unique. `content` is a snippet; a `pane` snippet on the component renders
    every pane instead (level 2). Both receive the pane and `{ size, index, count, orientation,
    collapsed }`. Extra members of a pane are kept.
  - There is one separator between each two neighbours. One pane has none; an empty list renders an
    empty root.
  - `orientation` is `horizontal` (side by side, following right-to-left) or `vertical` (stacked).
    Both work without a theme, and each pane scrolls its own overflow. SplitPanes can be nested.
  - Adding, removing or reordering panes keeps the state and the relative sizes of the others. A
    new pane without a size gets an equal share.
- **Sizes**:
  - Sizes are percentages of the room the panes share, without the separators. A pane's `size` is
    its initial one; panes without one share the rest equally.
  - `sizes` is bindable, a `Record<string, number>` by pane id, and wins over the panes' own `size`.
    It is plain JSON, so an app can store it as it is. Sizes that don't add up to 100 are scaled.
  - `min` and `max` are each a percentage (`20`) or pixels (`'200px'`).
  - Server-rendered HTML already has the right sizes, pixel limits included, with no shift when
    scripts run.
  - A limit that holds a pane back never rewrites `sizes`: after a narrow window grows again, the
    panes are back at their sizes. The snippets, events and `aria-valuenow` give the sizes shown.
- **Resizing**:
  - Moving a separator takes room from the neighbour on that side. Once it is at its smallest size,
    the next pane beyond it gives way. The same goes for panes at their largest size on the side that
    grows. Moving back within one drag puts every pane back where it was.
  - Dragging with mouse, touch or pen starts without a jump, selects no text, and goes on when the
    pointer passes over an `iframe`.
  - The arrow keys along the orientation move a separator by `step` percentage points (5 by default),
    swapped in right-to-left; Home and End go as far as the limits allow. Keys with Ctrl, Alt or Meta
    are left alone.
  - `onresize({ sizes, previousSizes, before, after, source, event })` runs for each change, and
    `onresizeend({ sizes, startSizes, before, after, source, event })` once per drag or key press
    that changed something. `before` and `after` are the panes beside the separator; `source` is
    `'pointer'` or `'keyboard'`.
  - `disabled` stops both, also in the middle of a drag, and takes the separators out of the tab
    order. A single pane is locked with an equal `min` and `max`.
- **Collapsing**:
  - A pane with `collapsible: true` can collapse; `collapsed` is a bindable list of pane ids.
  - Enter on a separator collapses or restores the pane before it, or the one after it when the first
    is not collapsible.
  - Dragging a separator until a collapsible neighbour would be under half its smallest size
    collapses it; dragging back restores it in the same gesture. The arrow key does the same: toward
    a collapsible neighbour already at its smallest size collapses it, and away from a collapsed one
    restores it. So every collapsible pane can be reached by keyboard.
  - Room freed by the person's collapse goes to the pane across the separator, and restoring takes it
    back from there. When the app changes `collapsed` itself, the open panes share it in proportion.
  - A collapsed pane has size 0, stays mounted with its state, and is `inert`. It comes back at the
    size it had. `oncollapsedchange(collapsed)` runs when the person changes it.
  - Focus inside a pane that collapses moves to the separator beside it.
- **Accessibility**: each separator is a focusable `role="separator"` with the perpendicular
  `aria-orientation`, `aria-controls` on the pane before it, `aria-valuemin`, `aria-valuemax` and
  `aria-valuenow` for that pane as whole percentages, and a name from `labels.separator(before,
  after)`, by default `Resize <label of the pane before>`.
- Persistence is left to the app. The docs show the SvelteKit recipe: write `sizes` to a cookie in
  `onresizeend` and read it in `+layout.server.ts`.
- The component has a contract JSON checked by `expectContract`, structural CSS only in
  `uikit-structure`, minimal and upwell styling, its own stories file, generated docs, and a size
  budget of measured × 1.05 rounded up to the next 10.
- `just check test` passes on both branches.

## Approach

**Order.** Two stacked branches: the panes and their resizing first, complete with themes and
stories, then collapsing on top. Together they are an estimated 900–1100 code lines.

**Markup.** A root `div` (`data-ui-split-pane`) holds, keyed by pane id, `[data-ui-split-pane-pane]`
and `[data-ui-split-pane-separator]`. State: `data-orientation`, `data-disabled` and `data-resizing`
on the root, `data-resizing` on the separator in use, `data-collapsed` on a collapsed pane. All other
attributes and `class` go to the root. Element ids come from `$props.id()` and the pane's index, never
from the pane's id.

**Sizing in CSS.** The root is a flex container and each pane is `flex: <size> 1 0` with its limits as
minimum and maximum size, written as inline custom properties. The browser's own flex algorithm then
applies the limits and hands the difference to the other panes, during server rendering and on window
resize, with no script. A percentage limit is written as a share of the room without the separators:
`calc((100% - (count - 1) * var(--ui-split-pane-separator-size, 8px)) * 0.2)`. The separator is in
the flow with that thickness, because a zero-width one could not be grabbed without a theme; themes
change it through the variable. Selectors use child combinators so that nested SplitPanes don't affect
each other. A vertical SplitPane needs a height from the consumer, which the docs say.

**Sizes in script.** `sizing.ts` holds pure functions over plain arrays, so they are tested without a
browser: read a limit, scale sizes to 100, `distribute` (the flex result for given sizes and limits),
and `moveSeparator(sizes, limits, index, delta)`, which grows one side and takes from the other,
nearest pane first, and returns new sizes. A drag always computes from the sizes at its start, which
is what makes moving back exact. `observeResize` runs only when a limit is in pixels, for the ARIA
values and the snippets; drags and keys measure the panes when they start. Before the first
measurement, a pixel limit counts as 0 or 100 for ARIA. When limits cannot all hold in a narrow
window, `min` wins, as in CSS, and the panes overflow the root.

**State.** `split-pane-model.svelte.ts` owns the derived layout and the resize actions, fed from the
`panes` list by getters, as `ToolbarModel` is. The behaviour runs on the model, not on the prop, so a
manual mode could feed it later. `sizes` is written only when a person resizes.

**Dragging.** One `createDraggable` per separator, with the separator as `target`, activation
`distance(0)`, and `movement` divided by the panes' shared room. A cancelled drag keeps the sizes
reached and ends like a release. Setting `disabled`, or changing the set of panes, during a drag calls
`cancel()` and reports `onresizeend`. `user-select: none` on the separator stops text selection.

**Collapsing (T3).** `collapsed` is kept apart from `sizes`: a collapsed pane's entry stays as the
size to come back to, and the layout gives it 0 and scales the open panes to 100. When the person
collapses a pane, its share is added to the pane across the separator, so that no other pane moves;
restoring takes it back with `moveSeparator`. `aria-valuemin` is 0 when the pane before the separator
is collapsible.

**Errors.** Ids go through `utils/ids.ts` `validateIds`. A size, percentage limit or `step` that is
not finite, a percentage outside 0–100, a `step` of 0 or less, a pixel limit that does not parse, `min`
above `max` in the same unit, and percentage minimums that add up to more than 100 throw a
`RangeError` starting with `SplitPane:`, as DatePicker does. Entries of `sizes` and `collapsed` for
unknown panes are ignored, since stored layouts outlive the panes they name.

**Compatibility.** A new entry; nothing existing changes.

## Rules check

- `AGENTS.md: Headless`: markers and `data-*` state as above, no class, contract checked in tests.
- `AGENTS.md: structural CSS`: `split-pane.css` holds only direction, pane sizing, scroll
  containment, `user-select` and the separator's grab thickness. The cursor, line and focus look
  belong to the theme.
- `AGENTS.md: Ship cost`: one subpath, no dependency; `createDraggable` is a large part of the size
  and is shared with Tabs and Toast. Each pull request explains its budget.
- `AGENTS.md: Collection component authoring`: levels 1 (`panes` with `content`) and 2 (the `pane`
  snippet) through `DataDrivenAuthoring`, driven from the model; no level 3.
- `AGENTS.md: Storybook`: one stories file with inline markup.
- `AGENTS.md: Generated API documentation`: descriptions on declarations, prose and the cookie
  recipe in `@component`; `just docs` regenerates.
- `GENERAL-6`: `orientation` and `source` are unions; pixel limits are the template type
  `` `${number}px` ``.
- `GENERAL-16`: files stay under about 400 lines.
- `GENERAL-17`: the kit's drag, resize and id checks are reused, not rewritten.
- `GENERAL-18`: each behaviour above has a test that fails without it.
- `pr-size.md`: each branch is under 1000 code lines and its pull request states the count.
- `github-stacks.md`: the two branches are one `gh stack`, registered and verified.

## Stacks

- **Stack 1**: base `master`
  1. `port/split-pane`: T1, T2
  2. `port/split-pane-collapse`: T3

## Files to touch

- `packages/svelte/src/lib/components/split-pane/` (new: `SplitPane.svelte`, `types.ts`,
  `sizing.ts`, `split-pane-model.svelte.ts`, `split-pane.css`, `index.ts`, tests and
  `SplitPaneTestHost.svelte`)
- `packages/svelte/src/lib/index.ts`
- `packages/svelte/package.json` (`exports` and `publishConfig.exports`), `size-budget.json`
- `contract/components/split-pane.json`
- `apps/svelte-storybook/stories/components/SplitPane.stories.svelte`
- `apps/svelte-storybook/themes/{minimal,upwell}/split-pane.css` and each theme's `index.css`
- `packages/svelte/docs/` (generated)

## Open questions

- ~~**Two panes that nest, or any number of panes?**~~ Answered: any number, from a `panes` list (Q33).
- ~~**Which units?**~~ Answered: sizes in percent, limits in percent or px (Q34).
- ~~**Should a pane be able to collapse?**~~ Answered: yes (Q35).

## Tasks

- [x] **T1 — SplitPane with resizing** (AGENTS.md: Headless, Ship cost; GENERAL-6, GENERAL-17,
  GENERAL-18) — done when: `just check test` passes on the branch
  - [x] **T1.1 — Types and sizing functions** — tier: standard; files:
    `packages/svelte/src/lib/components/split-pane/types.ts`, `sizing.ts`, `sizing.test.ts`; done
    when: unit tests cover initial sizes, scaling to 100, percent and pixel limits, limits that cannot
    all hold, `moveSeparator` in both directions with two, three and four panes including pushing past
    a pane at its limit and moving back, and each `RangeError`.
  - [x] **T1.2 — Model, component, structural CSS, contract and wiring** — tier: senior (drag,
    measured limits and a changing list meet here); depends on: T1.1; files: the rest of the
    `split-pane` folder, `packages/svelte/src/lib/index.ts`, `packages/svelte/package.json`,
    `size-budget.json`, `contract/components/split-pane.json`, `packages/svelte/docs/` (generated);
    done when: each acceptance criterion on panes, sizes, resizing and accessibility has a test, with
    drags driven by real input (`packages/svelte/src/lib/test/real-pointer.ts`), one test without a
    theme, one nested, one over an `iframe`, one changing `panes` during a drag, and a
    server-rendering test of the inline sizes.
- [x] **T2 — Themes, stories and docs** (AGENTS.md: Storybook, Generated API documentation) — tier:
  standard; depends on: T1; files: `apps/svelte-storybook/stories/components/SplitPane.stories.svelte`,
  `apps/svelte-storybook/themes/{minimal,upwell}/split-pane.css`, both `index.css`,
  `packages/svelte/docs/` (generated); done when: stories show two panes, three panes, vertical, pixel
  limits, nesting and disabled; both themes show the separator's line, cursor, hover, focus and
  dragging looks; the docs hold the cookie recipe; `just check test` passes.
- [ ] **T3 — Collapsible panes** (AGENTS.md: Headless, Storybook; GENERAL-18) — tier: senior (pointer,
  keyboard, focus and saved sizes meet here); depends on: T2; files: the `split-pane` folder,
  `contract/components/split-pane.json`, `size-budget.json`, the SplitPane stories file, both themes'
  `split-pane.css`, `packages/svelte/docs/` (generated); done when: each acceptance criterion on
  collapsing has a test, including collapsing and restoring in one real drag, by Enter and by arrow
  keys for a first, middle and last pane, a server-rendered collapsed pane, and focus; a story shows
  a collapsible sidebar and inspector; tidying deferred by the gate of `port/split-pane` is done;
  `just check test` passes.
- [ ] **Review** — `workflow:review` passes on the whole change

## Deviations

- **T1 ticked with one test still failing.** `stories.test.ts` asks for a stories file for every
  component subpath, and that file is T2's. Everything else in `just check test` passed; T2 makes it
  pass on the same branch.
- **`.prettierignore` names this plan.** The approved text is frozen, whitespace included, and it does
  not pass the format check.
- **Flex basis.** Panes use `flex: max(size * 10000, 1) 1 calc(room * size / 100)` instead of
  `<size> 1 0`: with a basis of 0, padding from a theme skewed the sizes, and a pane of size 0 left a
  gap when all others were at their largest.
- **Bad stored sizes throw.** An entry of `sizes` for an existing pane that is not a finite number of
  0 or more throws a `RangeError`, like a pane's own `size`. The cookie recipe checks what it reads.
- **`aria-valuemin` and `aria-valuemax`** are what the separator can reach now, which can be tighter
  than the pane's own limits.
- **Sizes of panes that are gone are kept.** A resize keeps the entries of absent panes in `sizes` and
  in the events, `startSizes` included, so a pane that comes back has its stored size.
- **Padding on a pane is documented, not measured.** Padding and border belong on what a pane renders.
- **A callback that throws ends the gesture** with one `onresizeend`, and the error goes on. If
  `onresizeend` throws as well, its error is reported too.
- **More files than planned.** The model was split to stay under 400 lines: `collapsing.ts`,
  `gesture.ts`, `keys.ts`, `limits-css.ts`, `measure.ts` and `keep-focus.svelte.ts`.
- **Events give the sizes to store.** While a pane is collapsed, `sizes` in the events equals the bound
  `sizes`: the collapsed pane keeps the size it comes back to. The snippets and `aria-valuenow` give
  the sizes shown. This departs from the acceptance criterion on sizes (Q36). Answered: the sizes to
  store, so that an app can save what an event gives it and get the same layout after a reload.
- **No gap beside a collapsed pane.** Open panes grow past their `max` when they could not fill the room
  otherwise.
- **The last open pane** cannot be collapsed with Enter. An app may collapse every pane; the separators
  stay and open them again.
- **Home and End** collapse nothing, and open a collapsed pane that grows. Holding Enter toggles once.
- **Opening one of several collapsed panes from the app** gives it a share in proportion, which can
  differ from the size it had: 25/50/25 with both sides collapsed opens one side at 33.
- **Opening with a key gives the room back exactly** when nothing changed since the person collapsed
  the pane, sizes set by the app included. The model remembers the layout from before. After a reload,
  and when a drag opens the pane, the nearest pane gives the room first.
- **The app changing `collapsed` during a drag** ends that drag with one `onresizeend`.
