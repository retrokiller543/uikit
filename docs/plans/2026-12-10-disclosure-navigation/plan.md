# Disclosure and navigation

**Branch:** port/disclosure

## Goal

Port row 12 of `docs/plans/2026-12-09-headless-port/plan.md` from uikit-old
(`retrokiller543/uikit-old` @ d049a69; local clone `/tmp/claude-1000/s/873246964023/scratchpad/uikit-old`)
as headless Svelte components:

- **Disclosure**, and a new **Accordion** built on the same open-state model.
- **Tabs**, with every uikit-old feature: activation modes, orientation and placement, panel mounting,
  equal sizing, trailing actions, the indicator, closing and reordering (pointer, keyboard and the
  reorder menu).
- **Breadcrumbs**, **Nav** and **PageHeader**.
- **Tag**, from Chip, with an optional remove button. FilterChip's criterion popover moves to row 14's
  FilterBar (#64), where filters bind to the collection model.

The user asked for uikit-old's power with simpler internals. That means keeping the features but
building them on pieces the kit already has: the sortable attachment, the floating layer, core
`observeResize`, `AccessibleName` and `DataDrivenAuthoring`. uikit-old's manual compound modes (Tabs, Breadcrumbs,
Nav) are dropped under the authoring rule. Their runtime registration and validation were the
hardest parts to follow.

There are four PRs of about 500–1000 code lines (tests and docs excluded), in one stack:

1. `port/disclosure`: this plan, Disclosure and Accordion.
2. `port/tabs`: Tabs.
3. `port/tabs-edit`: Tabs closing and reordering.
4. `port/navigation`: Breadcrumbs, Nav, PageHeader and Tag.

## Acceptance criteria

- Every component listed has:
  - a contract (`contract/components/<kebab>.json`) checked by `expectContract`;
  - its own subpath;
  - a size budget, set by hand at measured × 1.05 and rounded up to tens;
  - an inline stories file;
  - upwell theme styling;
  - complete generated docs.
- No component ships look. Structural CSS lives in `@layer uikit-structure`, in its own file, and
  only where behaviour needs it: the tabs list overflow, equal sizing, placement order and the
  indicator's positioning. PageHeader and Breadcrumbs ship none.
- Collection components (Accordion, Tabs, Breadcrumbs, Nav) follow authoring levels 1 and 2.
  Behaviour (roving focus, selection, open state, close and reorder) is driven by a model, not by the
  data prop, so level 3 could be added later.
- Every behaviour uikit-old's tests covered for these components has a test here, apart from manual
  mode. That includes the Tabs close-focus rules, the cancelled close, Alt+Shift and menu reorder,
  async reorder errors, the indicator snapping after a reorder, and the lazy and active panels.
- `just check test` and the Storybook build pass on every branch.

## Approach

Each component follows the merged components on master:

- `data-ui-*` parts, with state in `data-*` attributes;
- `class` and rest attributes go to the root;
- `$props.id()` for ids;
- `AccessibleName` for required names, and `SnippetOrLabel` for labels;
- `DataDrivenAuthoring` from `authoring.ts`;
- change events as interfaces;
- bindables with an untracked default copy (#40);
- `variant` and `size` become `data-variant` and `data-size`;
- stories inline under `Components/<Name>`;
- docs through `@component` and declarations with `@default`.

uikit-old drops the following in the port:

- `<style>` blocks and `--ui-*` look variables;
- `minTabSize`, which a theme sets on `[data-ui-tabs-tab]`;
- the `breadcrumb-item` and `tabs-reorder-menu` names, which become `data-ui-<component>-<part>`
  names.

### Disclosure and Accordion

- **Shared model:** `disclosure-model.svelte.ts` provides the id and ARIA helpers (`disclosureIds`,
  `triggerProps`, `contentProps`), not open state. Disclosure and Accordion each own their open
  state; Nav keeps each collapsible group's open state locally and uses the helpers for the ids
  and ARIA.
- **Disclosure** keeps uikit-old's behaviour:
  - bindable `open` or `defaultOpen`, which are exclusive;
  - `disabled`;
  - `onopenchange` with a source;
  - an `onclick` on the trigger can call `preventDefault()` to cancel the toggle;
  - `mount: 'always' | 'open'`, where `'always'` keeps the content, hidden, so its state survives.
- **Disclosure markup:** the trigger is a `trigger` snippet that receives
  `{ props, open, disabled, toggle }`. Spread `props` on your button and call `toggle(event)` from
  `onclick`; there is no attachment. That gives one real button and no compound child
  registration. `children` is the content.
- **Accordion** follows the APG accordion pattern:
  - `items` with an `item` snippet;
  - a `headingLevel`;
  - `multiple` or single selection, with `collapsible` in single mode;
  - bindable `value` (`string` or `string[]`);
  - per-item `disabled`;
  - Up/Down/Home/End between headers;
  - each content region is labelled by its header.

### Tabs

- **The tabs model:** `tabs-model.svelte.ts` holds selection, roving focus, activation and the
  focus source.
  - It is modelled on `MenuController`, adding orientation and RTL.
  - The items are the source of truth, and ids are validated as non-empty and unique.
  - It resolves the selection synchronously, so SSR selects the right tab.
- **The base PR (`port/tabs`) covers:**
  - roles and ARIA;
  - `automatic` and `manual` activation;
  - `orientation` and `placement`;
  - `panelMount: 'always' | 'lazy' | 'active'`;
  - `tabSizing: 'content' | 'equal'`, as `data-sizing`;
  - an `actions` snippet in a generated bar, outside the tablist;
  - the indicator.
- **The indicator:**
  - It is an `aria-hidden` part inside the list.
  - It is measured relative to the list, including the list's scroll offset, and the measurement is
    written as `--ui-tabs-indicator-x/-y/-width/-height`.
  - It remeasures through core `observeResize` on the list and the selected tab, on the list's
    scroll, and after the selection changes.
  - It sets `data-snap` after a reorder commit, so a theme can skip the transition.
  - Its structural CSS covers the absolute position, `pointer-events: none` and the translate.
- **The edit PR (`port/tabs-edit`) covers closing:**
  - Per-item `closable` with a required `onclose`, which the types enforce.
  - The close event can be cancelled.
  - The close target is an `aria-hidden` part inside the tab, because a button may not sit inside
    `role=tab`. Delete closes from the keyboard, and `aria-keyshortcuts` advertises it.
  - After the source removes the item, focus moves to the enabled tab now at the same index, or the
    last tab. Selection moves with it when the closed tab was selected.
- **The edit PR also covers reordering:**
  - `reorderable` with `pointer: 'handle' | 'tab'`, built on `createSortable` and
    `createOrderController`. It passes `keyboard: false`, and autoscroll is opted in explicitly.
  - Alt+Shift+Arrow moves the focused tab.
  - Shift+F10 or the grip opens a reorder menu on the floating layer, with "Move earlier" and "Move
    later".
  - `onreorder` may return a promise. Tabs checks that the source moved the tab, and calls
    `onreordererror` if it did not.
  - Tabs checks `disabled` and `canReorder` itself before calling `move()`, so #15 does not affect
    it.

### Navigation and Tag

- **Breadcrumbs:**
  - `<nav><ol>` with `items`, plus `item` and `separator` snippets;
  - `aria-current="page"` on the current item, which defaults to the last;
  - validation of blank and duplicate ids and of more than one current item.
- **Nav:**
  - `groups` of items, each item being a link, or a button when it has `onclick`, is disabled or has
    no `href`;
  - `aria-current` on the current item;
  - a disabled item's `reason` is linked through `aria-describedby` and visually hidden;
  - `icon` and `badge` snippets;
  - `orientation`;
  - collapsible groups use the Disclosure model.
- **PageHeader:** the `breadcrumbs`, `eyebrow`, `title` (required, with the heading level chosen by
  the consumer), `description`, `metadata` and `actions` snippets.
- **Tag:**
  - a `<span>` with `children`, attributes passed through, and `data-variant`;
  - an optional `onremove` adds a real remove button with `removeLabel`, which is required when
    `onremove` is set.

## Rules check

- **AGENTS.md: headless.** Every part and state is in the contracts and checked by `expectContract`.
  No component sets a class.
- **AGENTS.md: structural CSS.**
  - Tabs: list overflow, `flex: 1 1 0` for equal sizing, placement order and the indicator's
    positioning.
  - Disclosure: `[hidden]` content stays hidden.
  - Nav: the visually hidden reason.
  - No colour, spacing or timing values anywhere.
- **AGENTS.md: ship cost.** One subpath per component and no new dependencies. The sortable and
  floating code is reached only from Tabs with reordering.
- **AGENTS.md: authoring.** Levels 1 and 2 only, and behaviour comes from models.
- **AGENTS.md: Storybook and docs.** One inline stories file per component, regenerated with
  `just docs`.
- **pr-size.md and github-stacks.md.** Four PRs in one stack, with the code-line count in each body.
- **Memory: about 400 lines per file.** Tabs splits into a model, a reorder module, an indicator
  module and its components.

## Files to touch

- `packages/svelte/src/lib/components/{disclosure,accordion,tabs,breadcrumbs,nav,page-header,tag}/`
- `contract/components/{disclosure,accordion,tabs,breadcrumbs,nav,page-header,tag}.json`
- `apps/svelte-storybook/stories/components/<Name>.stories.svelte` and `apps/svelte-storybook/themes/upwell/`
- `packages/svelte/package.json` exports, `packages/svelte/src/lib/index.ts`, `size-budget.json`
- `packages/svelte/docs/`, generated

## Open questions

None. Sortable issues #15–#17 stay open; Tabs guards `move()` itself.

## Tasks

Each task is one branch, worktree `.claude/worktrees/<branch without port/>`.

- [ ] **T1 — Disclosure and Accordion** (`port/disclosure`). Done when:
  - the ARIA linkage, the cancelled toggle and both mount modes are tested;
  - the Accordion keyboard, single, collapsible and multiple modes, and disabled items are tested.
- [ ] **T2 — Tabs** (`port/tabs`), tier: senior. The model and types set the shape for T3. Depends
      on: T1. Done when:
  - both activation modes, orientation with RTL, placement and all three panel mount modes are
    tested;
  - equal sizing, actions outside the tablist, the indicator following the selection and SSR are
    tested.
- [ ] **T3 — Tabs closing and reordering** (`port/tabs-edit`). Depends on: T2. Done when:
  - close focus and selection, the cancelled close, and Delete blocked while a reorder is pending
    are tested;
  - Alt+Shift, menu and pointer reordering (handle and whole tab), disabled tabs that cannot be
    dragged, async reorder errors and the indicator snap are tested.
- [ ] **T4 — Breadcrumbs, Nav, PageHeader and Tag** (`port/navigation`). Depends on: T1, for Nav's
      collapsible groups. Done when:
  - the Breadcrumbs semantics, current-item rules and validation are tested;
  - the Nav links and buttons, disabled reasons and collapsible groups are tested;
  - the PageHeader DOM order and the Tag remove button and its name are tested.
- [ ] **Review**: a reviewer per task passes, and findings are fixed or filed.

## Deviations

- **T1, the Disclosure trigger:** `trigger` receives `{ props, open, disabled, toggle }`. The
  consumer spreads `props` on the button and calls `toggle(event)` from its `onclick`; there is no
  `{@attach}`.
  - Attachments don't run during SSR, so `aria-expanded` and `aria-controls` would be missing from
    the server HTML.
  - An attachment's listener also runs before the consumer's delegated `onclick`, so it couldn't
    honour that handler's `preventDefault()`.
- **T1, SSR tests:** `packages/svelte/vitest.config.ts` now has two projects. `browser` excludes
  `*.ssr.test.ts`, and `server` runs those files in Node, because `svelte/server` `render` fails in
  the browser project. Later tasks name their SSR tests `*.ssr.test.ts`.
- **T3, the Tabs budget:** 3720 rose to 13570 B, because the sortable and floating code is imported by
  every Tabs, not only reorderable ones. This contradicts the rules check's "reached only from Tabs
  with reordering". It is kept for v0, since size is a guardrail and not a design driver, and loading
  the reorder module only when `reorderable` is set is filed as a follow-up issue.
- **T3, reorder menu scope:** the reorder menu and Shift+F10 exist only with `pointer: 'handle'`, as in
  uikit-old. `beforeItem` and `afterItem` in the reorder event name the neighbours after the move,
  matching the close event.
- **T4, split in two:** T4 came to 1295 code lines, so it became `port/breadcrumbs` (Breadcrumbs and
  PageHeader, +500) and `port/navigation` (Nav and Tag, +795).
