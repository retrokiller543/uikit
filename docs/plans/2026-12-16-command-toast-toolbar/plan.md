# Toolbar, CommandPalette and ActionBar

**Branch:** port/toolbar

## Goal

Port row 15 of `docs/plans/2026-12-09-headless-port/plan.md` from uikit-old
(`retrokiller543/uikit-old` @ d049a69; local copy `/tmp/claude-1000/s/873246964023/scratchpad/uikit-old`)
as headless Svelte components, without Toast:

- **Toolbar**, from uikit-old's Toolbar: a row or column of command buttons with one tab stop.
- **CommandPalette**, from uikit-old's CommandMenu: a searchable list of commands in a modal dialog.
- **ActionBar**, from uikit-old's FloatingActionBar: a labelled bar of actions that floats over or
  sticks to the end of a scrolling view and tells that view how much room to keep free.

Toast leaves this row. The owner chose an own headless Toast with no svelte-sonner (Q22), which is a
project of its own, so it gets its own plan next, carrying the modal-dialog top-layer follower they
chose to keep (Q23). `toast.progress` and ProgressToast are dropped (Q23).

The owner wants uikit-old's power with simpler internals: keep the features, build on the kit's
existing pieces, and drop what made the old code hard to follow. The main drops are CommandMenu's
manual compound parts (`CommandMenu.Item`, `.Group`, …) with their registration and DOM-order
sorting, FloatingActionBar's scroll-container wrapper and its delegated-viewport mode, and
Toolbar's focus bookkeeping (`refocusVersion` and the focusout timeout).

## Acceptance criteria

- **Toolbar** (`@tosic/uikit-svelte/toolbar`):
  - `items` (`{ id, label, icon?, disabled?, hidden?, loading? }`, generic over the id type) renders
    the kit Button for each visible item; an `item` snippet replaces an item's content (level 2).
  - `role="toolbar"`, a required accessible name, `orientation` (`aria-orientation`,
    `data-orientation`), roving tabindex: exactly one enabled, visible item is a tab stop.
  - Arrows move and wrap along the orientation, horizontal arrows follow right-to-left, Home and End
    go to the ends; disabled, hidden and loading items are skipped and never run.
  - `onselect({ id, item, event })` runs on activation; a thrown error or a rejected promise goes to
    `onselecterror(error, { id, item })` and nothing else breaks.
  - The tab stop stays on the same id when `items` changes; when that item goes away while the
    toolbar holds focus, focus moves to the nearest item; an update while focus is elsewhere never
    takes focus.
  - Tabs uses the same roving-focus model and all Tabs tests pass unchanged.
- **CommandPalette** (`@tosic/uikit-svelte/command-palette`):
  - A modal dialog (the kit's DialogBase) with a search field (`role="combobox"`, `aria-controls`,
    `aria-expanded`, `aria-activedescendant`) and a `listbox` of `option`s; bindable `open` and
    `query`.
  - `items` (`{ id, label, keywords?, group?, shortcut?, disabled? }`) filtered by a
    case-insensitive substring match on label and keywords; a `filter(items, query)` prop replaces
    it. Items with a `group` are shown under that group's heading in order of first appearance.
  - The first enabled match is active on open and whenever the query changes, so Enter runs it (Q25).
  - Arrows wrap over enabled items, Home and End go to the ends, Enter runs the active item, Escape
    closes and returns focus to where it was; keys during IME composition do nothing; disabled items
    are announced but skipped; pointer movement makes an item active and the active item scrolls
    into view.
  - `onselect({ item, source: 'keyboard' | 'pointer', preventDefault })`; the palette closes unless
    the handler calls `preventDefault()`.
  - An `item` snippet (level 2), an `empty` snippet with a default text, and a `loading` state with
    its own text, both announced through `announcementAttributes`. Every text comes from a `labels`
    prop with English defaults.
  - Option ids are derived from position, never from the item's id; ids must be unique and non-empty.
  - The docs show opening it with the kit's `shortcut` attachment (`mod+k`); there is no shortcut
    prop.
- **ActionBar** (`@tosic/uikit-svelte/action-bar`) (Q24):
  - A `role="region"` bar with a required accessible name and `children` (usually a Toolbar).
  - `placement`: `sticky` (sticks to the end of its scroll container) or `overlay` (absolutely
    positioned over it); both work unthemed.
  - It measures its own block size and writes it as `--ui-action-bar-size` on its host: the element
    passed as `host`, else its parent. The host gets `data-ui-action-bar-host`, and structural CSS
    there keeps that much room free (`padding-block-end` and `scroll-padding-block-end`), so the last
    row is never hidden under the bar. Both go away when the bar unmounts.
  - `visible` (default `true`) shows and hides it; with `keepSpace`, a hidden bar stays rendered with
    `inert` and `aria-hidden`, and its room stays reserved, so the view doesn't jump.
- Each component has its contract JSON checked by `expectContract`, structural CSS only in
  `uikit-structure`, minimal and upwell theme styling, its own stories file, generated docs, and a
  size budget of measured × 1.05 rounded up to the next 10.
- `just check test` passes on every branch.

## Approach

**Order.** One stack on `master`. Toolbar comes first because it lifts the roving-focus model out of
Tabs; CommandPalette and ActionBar don't depend on it but sit above it so the stack stays linear and
each shared list file is touched in order. The top branch is the tidying pass for what the gates
below defer.

**Roving focus (T1).** `components/tabs/tabs-model.svelte.ts` already has what Toolbar needs:
`direction(event, element, modified)` (orientation, right-to-left, modifier guard), `move()` (wrap
over enabled items), `nearestEnabled()`, `register()`, `focus()` and `refocus()`. Move these into
an internal `utils/roving.svelte.ts` (`RovingModel<Item extends { id: string | number }>`, with an
`isEnabled(item)` callback), keep Tabs' selection and panels in `TabsModel`, and make `TabsModel`
use `RovingModel`. Tabs' public behaviour and tests do not change. Toolbar is then a small
component over `RovingModel` and the kit Button (`variant`/`size` left to themes; `loading` and
`icon` passed through). Ids are validated the way `validateTabsItems` does (unique, non-empty);
share that check rather than copy it. The "nearest item after removal, only while focused" rule
follows `focusin`/`focusout` state held in the model instead of uikit-old's version counter and
timeout.

**CommandPalette (T2).**

- Renders `DialogBase` (`components/dialog/DialogBase.svelte`) with a new `DialogKind`
  `'command-palette'`: that gives `data-ui-command-palette` markers, scroll lock, focus return,
  outside-click close and `onrequestclose` without uikit-old's mirrored `open` effect. The title is
  `labels.title`, visually hidden.
- The list runs on `ListboxModel` (`components/combobox/listbox.svelte.ts`). Items map to its
  options (`id` → `value`, `label`, `keywords`, `disabled`); the model's `filter` config carries the
  query filter. `ListboxConfig` gains `wrap?: boolean` (default `false`, so Combobox keeps stopping
  at the ends); the palette passes `true`, as uikit-old's palette did.
- Groups are computed from the filtered options (a `group` string per item, ungrouped items first
  with no heading) and rendered as `role="group"` with `aria-labelledby` its heading. Navigation
  stays flat over the filtered options.
- The palette activates `model.first()` on open and after each query change. `onselect`'s
  `preventDefault` keeps it open.
- Types use `DataDrivenAuthoring` from `authoring.ts` (no manual mode; level 3 only after an issue,
  per AGENTS.md).

**ActionBar (T3).** A small component: `observeResize` (`core/src/attachments/observeResize.ts`)
reports the bar's `blockSize`; the bar writes `--ui-action-bar-size` and `data-ui-action-bar-host` on
its host and removes both on unmount. Structural CSS in `action-bar.css`: `position: sticky;
inset-block-end: 0` for `sticky`, `position: absolute; inset-inline: 0; inset-block-end: 0` for
`overlay`, and on `[data-ui-action-bar-host]` `padding-block-end` and `scroll-padding-block-end`
from the variable. No spacing, colour or safe-area values beyond what the behaviour needs; themes add
the inset.

**Tidying (T4).** Before the top branch's first review, fix what the gates of T1–T3 deferred as
tidying. A fault found later, or a fix a review needs on a branch that is already merged, gets a
second plan whose branch joins this stack; no branch is started outside a plan.

**Compatibility.** All three are new public entries; nothing existing changes its API. Tabs changes
internally only.

## Rules check

- `AGENTS.md: Headless`: each component marks `data-ui-<component>` and its parts, keeps state in
  `data-*`, sets no class; contract JSON per component, checked by `expectContract`.
- `AGENTS.md: structural CSS`: only `toolbar.css` (direction), `command-palette.css` (list scroll
  containment) and `action-bar.css` (placement and reserved room), in `uikit-structure`, with no
  colour, spacing, typography, radius, shadow or timing.
- `AGENTS.md: Ship cost`: one subpath per component, no runtime dependency, `sideEffects: false`,
  budgets measured × 1.05; the PR explains each new budget.
- `AGENTS.md: Collection component authoring`: Toolbar and CommandPalette support levels 1 and 2
  (`items` + `item` snippet), driven from the model, not the data prop; no level 3.
- `AGENTS.md: Storybook`: one stories file per component with inline markup, both themes.
- `AGENTS.md: Generated API documentation`: descriptions on declarations, `@component` prose with
  the mod+K recipe, `just docs` regenerates; never hand-edited.
- `GENERAL-3`: invalid ids throw the kit's typed error, like `validateTabsItems`.
- `GENERAL-6`: `orientation`, `placement` and `source` are unions.
- `GENERAL-16`: files stay around 400 lines; `tabs-model.svelte.ts` shrinks.
- `GENERAL-17`: one roving model for Tabs and Toolbar; one id check; one listbox model for Combobox
  and CommandPalette.
- `GENERAL-18`: every behaviour above has a test that fails without it.
- `GENERAL-21`: new entries only; Tabs internals change without API change. Breaking changes are
  free before the first release anyway.
- `pr-size.md`: each branch is well under 1000 code lines; each PR states its count.
- `github-stacks.md`: the four branches are one `gh stack`, registered and verified.

## Stacks

- **Stack 1**: base `master`
  1. `port/toolbar`: T1
  2. `port/command-palette`: T2
  3. `port/action-bar`: T3
  4. `port/row-15-tidy`: T4

## Files to touch

- `packages/svelte/src/lib/utils/roving.svelte.ts` (new), `roving.svelte.test.ts`
- `packages/svelte/src/lib/components/tabs/tabs-model.svelte.ts`
- `packages/svelte/src/lib/components/toolbar/` (new: `Toolbar.svelte`, `types.ts`, `index.ts`,
  `toolbar.css`, tests and test host)
- `packages/svelte/src/lib/components/command-palette/` (new: `CommandPalette.svelte`, `types.ts`,
  `index.ts`, `command-palette.css`, tests and test host)
- `packages/svelte/src/lib/components/combobox/listbox.svelte.ts` (`wrap`)
- `packages/svelte/src/lib/components/dialog/internal.ts` (`DialogKind`)
- `packages/svelte/src/lib/components/action-bar/` (new: `ActionBar.svelte`, `types.ts`, `index.ts`,
  `action-bar.css`, tests and test host)
- `contract/components/toolbar.json`, `command-palette.json`, `action-bar.json`
- `packages/svelte/package.json` (`exports` and `publishConfig.exports`), `size-budget.json`
- `apps/svelte-storybook/stories/components/Toolbar.stories.svelte`,
  `CommandPalette.stories.svelte`, `ActionBar.stories.svelte`
- `apps/svelte-storybook/themes/{minimal,upwell}/{toolbar,command-palette,action-bar}.css` and
  each theme's `index.css`
- `packages/svelte/docs/` (generated)

## Open questions

- ~~**How should Toast be built?**~~ Answered: an own headless Toast without svelte-sonner, in its
  own plan, not this one (Q22).
- ~~**Which Toast extras stay?**~~ Answered: the modal-dialog top-layer follower stays (in the Toast
  plan); `toast.progress` and ProgressToast are dropped (Q23).
- ~~**How should ActionBar be shaped?**~~ Answered: just the bar, exposing its size (Q24).
- ~~**Which CommandPalette additions?**~~ Answered: the first match is active on open and as you
  type; the query is kept on close, there is no shortcut prop (a documented recipe instead) and no
  async source (Q25).
- ~~**Toolbar naming and scope?**~~ Answered: `items`, an `item` snippet and `onselect`; buttons
  only, no toggles or separators (Q26).

## Tasks

Each task is one branch; its worktree comes from `work` (`branch`). Every task ships its contract,
structural CSS, both themes, stories, docs and budget.

- [x] **T1 — Toolbar and the shared roving model** (`port/toolbar`), tier: standard. Done when:
  - `RovingModel` is tested on its own: direction by orientation and right-to-left, wrap over
    enabled items, Home/End, nearest enabled item, refocus by id;
  - every existing Tabs test passes unchanged with `TabsModel` on `RovingModel`;
  - Toolbar's one tab stop, wrap and skip, Home/End, right-to-left, vertical, typed id and the
    original event in `onselect`, sync throws and rejections going to `onselecterror`, never running
    disabled, hidden or loading items, the tab stop kept by id across updates, focus moving to the
    nearest item only while focused, the `item` snippet, the accessible name and SSR are tested;
  - `just check test` passes.
- [x] **T2 — CommandPalette** (`port/command-palette`), tier: standard. Depends on: T1. Done when:
  - `ListboxModel`'s `wrap` is tested, and Combobox's tests pass unchanged;
  - filtering and a custom `filter`, groups and their headings, the first match active on open and
    on query change, wrap with disabled items skipped and still announced, Home/End, Enter running
    with `source: 'keyboard'` and a click with `source: 'pointer'`, `preventDefault` keeping it open,
    closing on select, Escape returning focus to the trigger, IME composition not running anything,
    the active item scrolled into view, an outside change of `query` shown in the field, the empty
    and loading states announced, `labels`, invalid ids throwing and SSR are tested;
  - `just check test` passes.
- [x] **T3 — ActionBar** (`port/action-bar`), tier: standard. Depends on: T2. Done when:
  - the region and its name, both placements unthemed, the size variable and host marker written on
    the parent and on a given `host`, the variable following a wrap that makes the bar taller, the
    last row of a scrolled host visible above the bar, `visible` and `keepSpace` (`inert`,
    `aria-hidden`, room kept), cleanup on unmount and SSR are tested;
  - `just check test` passes.
- [x] **T4 — Tidying pass** (`port/row-15-tidy`), tier: standard. Depends on: T3. Fixes every
      finding the gates of T1–T3 deferred as tidying, before this branch's first review. Done when the
      deferred tidying rows are fixed and `just check test` passes.
- [ ] **Review** — `workflow:review` passes on each branch, CodeRabbit has finished on each pull
      request with every thread answered, and the deferred rare faults are in one follow-up issue.

## Deviations

- **T1, Toolbar markers.** No `data-ui-toolbar-item` marker: the contract helper checks a nested
  kit Button against the Button contract only, so the toolbar contract has no parts and themes
  style `[data-ui-toolbar] [data-ui-button]`. Button keeps its default `variant` in the markup; the
  themes override it under `[data-ui-toolbar]`.
- **T1, loading items.** A loading item is skipped for the tab stop and activation and gets
  `tabindex="-1"`; arrows from a focused item that turned loading or disabled go to its enabled
  neighbours (Toolbar and Tabs).
- **T1, focus tracking.** "Focus owed after removal" follows `focusin`/`focusout` listeners on the
  root, settled in a microtask (a removed element's blur has no `relatedTarget`), not `$effect.pre`.
  Only Chromium is tested.
- **T1, errors.** Without `onselecterror`, a throw or rejection from `onselect` goes to
  `reportError` (the window `error` event) instead of being dropped as in uikit-old.
- **T1, ids.** One `validateIds(items, noun)` in `utils/ids.ts` serves Tabs and Toolbar;
  `validateTabsItems` stays as a thin wrapper. Items are `Item extends ToolbarItem` with
  `id: string | number`, as in Carousel.

### T2 CommandPalette

- Item ids are `string` only: the listbox option value is a string, and a number id would let `1` and `'1'` collide.
- A custom `filter` decides which items show, not their order; display order stays that of `items`.
- `closeOnOutside` defaults to `true` for the palette (DialogBase defaults to `false`).
- An error thrown in `onselect` is not caught and keeps the palette open; the plan lists no `onselecterror` for the palette.
- Extra `labels` keys `placeholder` and `list`, so every text is configurable.
- Review fixes reached DialogBase: a press that starts inside the box and is released over the backdrop no longer closes Dialog, ConfirmDialog, Sheet or the palette, and a consumer `onpointerdown` is still called.
- CommandPalette and Toolbar are also exported from the package root (CodeRabbit on #108).

### T3 ActionBar

- An overlay bar sits beside the scroller in a wrapper that does not scroll (inside the scroller it would scroll away); `host` names the scroller, and the bar marks its parent `data-ui-action-bar-anchor`, which the structural CSS makes `position: relative`.
- The host marker is valued: `data-ui-action-bar-host="sticky|overlay"`. Host and anchor are contract parts.
- Room is reserved on the host (`padding-block-end`, `scroll-padding-block-end`) only for `overlay`; a sticky bar is already in the flow. The host gets `box-sizing: border-box`.
- `visible=false` with `keepSpace` gives `visibility: hidden`, `inert` and `aria-hidden`.
- Story scrollers are `role="region" tabindex="0"`, so they are keyboard reachable.
