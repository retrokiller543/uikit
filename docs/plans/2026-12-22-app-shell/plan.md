# Headless AppShell core

**Branch:** port/app-shell
**Issue:** #44

## Goal

Port AppShell, the last layout piece of `docs/plans/2026-12-09-headless-port/plan.md`, as a headless
Svelte component family, following the direction in issue #44. The reference is uikit-old's AppShell
(`retrokiller543/uikit-old` @ d049a69, `src/lib/components/AppShell/`): a typed family from
`defineAppShell` with Root, Region, Area and Trigger, modes chosen by media queries after a
server-rendered `initial`, openable regions and several presentations.

The port keeps those features and changes the model: the layout is state, not schema. A region no
longer has a fixed `placement`; a docking list says which edge each region is on, a person or the app
can move regions with commands, and a region renders the component that fits its location. Moves run
inside a view transition so shared elements can morph.

This plan is the core and its drawers (Q39). Resizing regions, drag and dock, IDE-style splits and
tiling are the optional second layer of #44 and get their own plan, built on SplitPane and the
sortable attachment.

Dropped from uikit-old: `placement` in the definition and the per-mode `presentation` maps on Region
and its resize props (all now in the layout, or in the later plan), the uikit-old `Drawer` component
(drawers use the kit's own dialog base), and the `Proxy` that binds props to the definition where a
simpler route works.

## Acceptance criteria

- **Definition** (`@tosic/uikit-svelte/app-shell`):
  - `defineAppShell({ main, regions, modes?, responsive? })` returns `{ Root, Region, Area, Trigger,
    use, definition }`, typed by the definition's literal ids, as in uikit-old. Each region declares
    `edges` it may take (`'top' | 'bottom' | 'start' | 'end'`), `areas`, `required`, `requiredAreas`,
    `openable` and `defaultOpen`. `main` names the region that fills what the docked regions leave.
  - Without `modes`, the shell has one mode, `'default'`. `responsive: { initial, queries }` renders
    `initial` on the server and during hydration, then follows `matchMedia`; Root's `mode` overrides it.
  - A definition that is not valid (unknown `main`, a region without edges that is not `main`, an
    `initial` or query mode that is not declared, duplicate areas) throws an `Error` starting with
    `AppShell:`.
- **Layout as state**:
  - A layout is a list of docks `{ region, edge, size?, presentation? }`. Each dock takes the whole
    remaining length of its edge, in list order, so order decides who owns the corners; `main` fills
    the rest. `size` is a CSS length (`'16rem'`, `'240px'`); without it the region takes its content's
    size. The layout is plain JSON.
  - Root takes `layouts`, a bindable record of one layout per mode, and renders the current mode's.
    A static app passes one constant layout. A region missing from the current layout is not shown.
  - Docks for unknown regions, for `main`, on an edge the region does not allow, or for a region
    already docked are ignored, since stored layouts outlive the regions they name.
  - Server-rendered HTML already places every region, with no shift when scripts run.
- **Presentations**: a dock's `presentation` is `inline` (the default), `collapsible` (inline, hidden
  while closed), `stack` (laid over `main` along its edge), `hidden`, `drawer` (a native dialog on the
  dock's edge, Q39) or `custom` (the Region's `custom` snippet renders it, receiving the content once,
  the open controls and `layout: 'inline' | 'overlay'`). Areas take `inline`, `hidden` or `custom`
  per mode, as in uikit-old.
- **Location-specific content** (Q40):
  - Region takes snippets per edge, `top`, `bottom`, `start` and `end`, and a `children` snippet that
    receives `{ edge, orientation, presentation, mode, open }`. The built-in `children` is what powers
    the edge snippets: it renders the snippet of the region's edge, else the one of the opposite edge
    with the same orientation. A given `children` replaces it.
  - A region that cannot render one of its declared edges throws an `AppShell:` error when it mounts.
  - Every region carries `data-edge`, `data-orientation` and `data-presentation`, so its content can
    switch orientation.
- **Opening**: openable regions have an open state, changed by `Trigger` (`aria-expanded`,
  `aria-controls`), by the controller from `use()` (`mode`, `isOpen`, `open`, `close`, `toggle`), and
  for a drawer by Escape and an outside click as the dialog allows. `onopenchange({ region, open,
  source })` runs for each change.
- **Moving** (`use()`): `move(region, edge, index?)` and `setPresentation(region, presentation)`
  change the current mode's layout and write it to `layouts`. A move the definition does not allow
  does nothing. When the location's component changes, the change runs inside
  `document.startViewTransition()` where available and flushes inside its callback; Root's
  `transition` prop turns that off or wraps it. The shell sets no `view-transition-name`. A region
  whose component stays is re-placed and never remounted, so scroll, open menus and focus survive.
- **Reading order**: after a layout changes, the regions' DOM order follows the visual order (top,
  start, main, end, bottom by dock order), and focus inside a moved region stays where it was.
- **Drawers**: a drawer is a native `<dialog>` named by the Region's `label`, opened by its Trigger or
  the controller. It closes when a link inside it is followed (not for `target="_blank"`, a modifier
  click, a download or a `defaultPrevented` click), on `popstate`, and on the Navigation API's
  `navigate` event where there is one. `closeOnNavigate: false` on the Region turns that off.
- **Regions and areas**: `as` picks the element (`aside`, `nav`, `main`, `header`, `footer`, `section`
  or `div`), `scroll` makes it the scroll owner, `visible: false` hides it without changing its open
  state. A `required` region or area that is missing throws an `AppShell:` error once Root mounts.
- Persistence is the app's. The docs show the SvelteKit recipe: write `layouts` to a cookie when it
  changes and read it in `+layout.server.ts`, so the server renders the person's layout.
- Each part has a contract JSON checked by `expectContract`, structural CSS only in
  `uikit-structure` (the grid, docking, stacking, scroll containment, the drawer's position), minimal
  and upwell styling, its stories, generated docs, and a size budget of measured × 1.05 rounded up to
  the next 10.
- `just check test` passes on every branch.

## Approach

**Layout functions.** `layout.ts` is pure. `cleanLayout(definition, layout)` drops the docks the
criteria say to ignore. `dockGrid(layout)` turns the docks into a CSS grid: each `start` or `end`
dock adds a column and each `top` or `bottom` dock a row, on its own side of `main`, and each dock
spans the lines that were still free when it docked. It returns the `grid-template-columns`,
`grid-template-rows` and a `grid-area` per region, which Root and Region write as inline styles, so
server-rendered HTML is already placed. `visualOrder(layout, main)` gives the reading order, and
`moveDock(layout, region, edge, index)` the layout after a move.

**Rendering.** Root owns the order. A Region registers its snippets and props with Root through
context while it initialises and renders nothing in place; Root renders the registered regions in a
keyed `{#each}` in `visualOrder`. Svelte then owns every DOM move, which reordering nodes by hand
would break. A keyed move must keep focus, so Root restores it after a reorder where the browser drops
it. Registration runs before Root's `{#each}` in both server rendering and hydration, because Root
renders `children` first.

**Modes.** As in uikit-old: `initial` until mount, then the first matching query, unless `mode` is
given. Switching modes shows that mode's layout from `layouts`.

**Presentations.** `stack` places the region in `main`'s grid area along its edge. `collapsible` and
`drawer` follow the open state. A drawer renders through the dialog base under Dialog and Sheet:
`DialogKind` gains `app-shell-drawer`, and the base takes a `label` in place of a visible `title`, so
the kit has one modal dialog with Escape, outside clicks, focus return and scroll lock. Its
positioning lines are repeated in `app-shell.css`, since each component ships its own CSS.

**Transitions.** Commands compute the next layout, then apply it with
`document.startViewTransition(() => { write; flushSync(); })` where the API exists, else directly.
`transition: false` applies directly; a function receives the update and runs it itself.

**Errors.** Definition errors throw when `defineAppShell` runs; missing required parts and edges a
region cannot render throw once mounted. Messages start with `AppShell:`.

**Compatibility.** A new entry; DialogBase changes add an optional prop and a kind, nothing existing
changes.

## Rules check

- `AGENTS.md: Headless`: `data-ui-app-shell`, `-region`, `-area`, `-trigger`, `-drawer` and state in
  `data-mode`, `data-edge`, `data-orientation`, `data-presentation`, `data-open`; no class; contracts
  checked in tests.
- `AGENTS.md: structural CSS`: `app-shell.css` holds only grid, docking, stacking, scroll containment,
  `hidden` handling and the drawer's position; no colour, spacing or timing.
- `AGENTS.md: Ship cost`: one subpath, no dependency; drawers reuse the dialog base. The second layer
  of #44 gets its own subpaths in its own plan. Each pull request explains its budget.
- `AGENTS.md: Collection component authoring`: page structure is not a collection (#44), so the
  compound parts stay; Region's edge snippets and `children` are the level 2 templates.
- `AGENTS.md: Storybook`: one stories file per public component with inline markup.
- `AGENTS.md: Generated API documentation`: descriptions on declarations, prose and the cookie recipe
  in `@component`; `just docs` regenerates.
- `GENERAL-6`: ids, modes, edges and presentations are literal unions from the definition.
- `GENERAL-16`: files stay under about 400 lines.
- `GENERAL-18`: each criterion has a test; moves, focus and drawers use real input.

## Stacks

- **Stack 1**: base `master`
  1. `port/app-shell`: T1, T2, T3
  2. `port/app-shell-drawers`: T4
  3. `port/app-shell-moves`: T5

## Files to touch

- `packages/svelte/src/lib/components/app-shell/` (new: `defineAppShell.ts`, `types.ts`, `layout.ts`,
  `AppShellRoot.svelte`, `AppShellRegion.svelte`, `AppShellArea.svelte`, `AppShellTrigger.svelte`,
  the model, `app-shell.css`, `index.ts`, tests and test hosts)
- `packages/svelte/src/lib/components/dialog/DialogBase.svelte`, `internal.ts`, `dialog.css` (T4)
- `packages/svelte/src/lib/index.ts`, `packages/svelte/package.json` (`exports` and
  `publishConfig.exports`), `size-budget.json`
- `contract/components/app-shell.json`
- `apps/svelte-storybook/stories/components/AppShell.stories.svelte` (and its `.play.ts`)
- `apps/svelte-storybook/themes/{minimal,upwell}/app-shell.css` and each theme's `index.css`
- `packages/svelte/docs/` (generated)

## Open questions

- ~~**What should the first AppShell plan cover?**~~ Answered: core and drawers now; resizing, drag
  and dock and tiling in a later plan (Q39).
- ~~**How does a region say what renders at each location?**~~ Answered: both; snippets per edge,
  powered by the built-in `children`, which an app can replace (Q40).
- ~~**Do per-mode layouts replace the fixed placement?**~~ Answered: yes; regions declare `edges`
  and each mode has a layout (Q41, decided by the lead as asked).

## Tasks

- [x] **T1 — Types and layout functions** (GENERAL-6, GENERAL-18) — tier: standard; files:
  `packages/svelte/src/lib/components/app-shell/types.ts`, `layout.ts`, `layout.test.ts`; done when:
  unit tests cover `cleanLayout` dropping each kind of bad dock, `dockGrid` for no docks, one per edge,
  two on one edge, and corner ownership by order (a header before or after the sidebars),
  `visualOrder` for those layouts, and `moveDock` to another edge and index; `just check` passes.
- [x] **T2 — Root, Region, Area, Trigger and modes** (AGENTS.md: Headless, Ship cost; GENERAL-18) —
  tier: senior (registration, keyed rendering, server rendering and modes meet here); depends on: T1;
  files: the rest of the `app-shell` folder, `packages/svelte/src/lib/index.ts`,
  `packages/svelte/package.json`, `size-budget.json`, `contract/components/app-shell.json`,
  `packages/svelte/docs/` (generated); done when: each criterion on the definition, layout as state,
  presentations other than `drawer`, location-specific content, opening (without drawers), regions
  and areas has a test, with one test without a theme, a server-rendering test of the grid and
  placement, a hydration test with `responsive`, and type tests for the literal ids; `just check test`
  passes.
- [x] **T3 — Themes, stories and docs** (AGENTS.md: Storybook, Generated API documentation) — tier:
  standard; depends on: T2; files: `apps/svelte-storybook/stories/components/AppShell.stories.svelte`,
  its `.play.ts`, `apps/svelte-storybook/themes/{minimal,upwell}/app-shell.css`, both `index.css`,
  `packages/svelte/docs/` (generated); done when: stories show a static app (header, sidebar, main),
  responsive modes, a collapsible sidebar with a Trigger, a stacked region, areas and a top bar that
  becomes a side rail in another mode's layout; both themes style the regions; the docs hold the cookie
  recipe; `just check test` passes.
- [x] **T4 — Drawers** (AGENTS.md: Headless, Storybook; GENERAL-18) — tier: senior (the dialog base,
  open state and navigation meet here); depends on: T3; files: the `app-shell` folder,
  `packages/svelte/src/lib/components/dialog/DialogBase.svelte`, `internal.ts`, `dialog.css`,
  `contract/components/app-shell.json`, `size-budget.json`, the AppShell stories, both themes'
  `app-shell.css`, `packages/svelte/docs/` (generated); done when: each criterion on drawers has a
  test, with real clicks on links (plain, `target="_blank"`, modifier, download, prevented), a
  `popstate`, a stubbed Navigation API, Escape, an outside click and focus return; Dialog, Sheet,
  ConfirmDialog and CommandPalette tests still pass; a story shows a navigation drawer on a narrow
  mode; tidying deferred by the gate of `port/app-shell` is done; `just check test` passes.
- [x] **T5 — Moving regions and view transitions** (AGENTS.md: Headless, Storybook; GENERAL-18) —
  tier: senior (layout writes, transitions, keyed moves and focus meet here); depends on: T4; files:
  the `app-shell` folder, `contract/components/app-shell.json`, `size-budget.json`, the AppShell
  stories, both themes' `app-shell.css`, `packages/svelte/docs/` (generated); done when: each
  criterion on moving and reading order has a test, including a move that keeps a region's component
  mounted with its scroll and focus, a move that swaps it inside a view transition, a browser without
  the API, `transition: false` and a wrapping function, a disallowed move, and DOM order after moves
  with focus kept; a story offers "Move to …" commands with shared `view-transition-name`s in the
  themes; tidying deferred by the gates below is done; `just check test` passes.
- [ ] **Review** — `workflow:review` passes on the whole change

## Deviations

- **T1, `moveDock` index**: `index` is the place in the whole layout list, counted without the moved
  dock and limited to the list, since list order decides the corners. Without one a docked region
  keeps its place and an undocked one goes last.
- **T1, reading order**: `end` and `bottom` docks read in reverse list order, since the first of them
  is the outer one. That is what "follows the visual order" means.
- **T1, `dockGrid`**: every dock it is given gets a track, so Root passes only the docks that take
  room (not `stack`, `hidden`, `drawer` or a closed `collapsible`) and places `stack` in the returned
  `main` area. A dock without a size gets `auto`, `main` gets `minmax(0, 1fr)`.
- **T1, definition**: without `modes` the mode id is `'default'`; `edges`, `areas` and
  `requiredAreas` are optional. Validating the definition is part of T2.
- **Stored layouts are checked (T2 extends `layout.ts`)**: layouts come from cookies, and `size` is
  written into the grid. `cleanLayout` also drops a dock whose `size` is not one CSS length (a number
  with a unit, `auto`, or a `minmax`, `min`, `max`, `fit-content` or `clamp` of those, with no `;`,
  `{`, `}` or quotes) and one whose `presentation` is not a known one. T2 owns `layout.ts` for this,
  with tests.
- **A move across orientations drops the size (T5)**: a 16rem-wide sidebar moved to `top` would
  otherwise become 16rem tall. `move` keeps `size` only when the orientation stays.
- **Plans are left out of prettier**: `.prettierignore` holds `docs/plans/*/plan.md`, since prettier
  rewraps the indented task lines that the workflow reads.
- **T2, `customLayout`**: Region takes `customLayout?: 'inline' | 'overlay'` (default `inline`), the
  `layout` its `custom` snippet receives; a dock has no field for it. A region's custom snippet
  renders inside the region element, which stays the grid item; an Area's wraps its element, as in
  uikit-old.
- **T2, rendering**: `defineAppShell` keeps uikit-old's `Proxy`, which adds one hidden `__shell` prop,
  with context keys per shell so nested shells don't mix. Anything in Root's `children` that is not a
  Region (a Trigger written there) renders before the shell element. An internal
  `AppShellRegionView.svelte` renders each region in Root's keyed `{#each}`.
- **T2, grid**: only mounted regions that take room get a track. `stack` and `custom` with `overlay`
  sit in main's area; `hidden`, `drawer` (until T4), a closed `collapsible` and `visible: false` stay
  mounted with `hidden`. Root is `100dvh` tall without clipping, so an unthemed shell still scrolls.
- **T2, extra state attributes**: `data-main`, `data-overlay`, `data-scroll`, `data-region` and
  `data-area`, all in the contract.
- **T2, Trigger**: toggles on click like the dialog trigger, and passes `openRegion`, `closeRegion`
  and `toggle` as uikit-old did. A Trigger for a region that is not openable throws when clicked.
- **T2, modes and layouts**: Root's `mode`, else the first matching query in key order, else
  `initial`, else `'default'`. `layouts` needs every mode; `mode` is required in the types when there
  are modes and no `responsive`, and a missing one throws. An Area's mode left out of its map is
  `inline`. Setting edge or `custom` snippets on the main region is a type error.
- **T2, stored sizes**: `isTrackLength` in `length.ts` checks a dock's `size`; `calc()` and `var()`
  are not allowed, as the list above leaves them out.
- **T2, stories file early**: `stories.test.ts` needs a stories file for every subpath, so T2 added a
  minimal "Static app" story that T3 extends; the docs page is `components/AppShell.md`.
- **T3, cookie recipe in two places**: Root comes from `defineAppShell` and is no export of its own,
  so its `@component` comment does not reach the generated docs. The recipe is there and in the "Top
  bar to side rail" story, which `AppShell.md` shows.
- **T3, plain links in stories**: importing `Nav` into the AppShell stories made the docs generator
  move Nav's entries to the AppShell page, so the stories use plain links.
- **T3, modes in stories**: "Areas" and "Top bar to side rail" switch modes with a button so they
  look the same at any width; "Responsive modes" uses media queries. `stack` does not follow the open
  state, so its story toggles `visible`.
- **T4, drawer as DialogBase**: a `drawer` dock renders its region inside `DialogBase`
  (`kind="app-shell-drawer"`), which gains an optional `title` and a `label` for `aria-label`; the
  edge positioning is copied from `sheet.css` into `app-shell.css`. The `defineAppShell` budget rises
  to 8480 because the drawer imports the dialog.
- **T4, open-change sources**: `AppShellOpenChangeSource` gains `escape`, `outside`, `native` and
  `navigation`, so `onopenchange` tells why a drawer closed.
- **T4, links judged on `window`**: Svelte delegates `onclick`, so a listener on the dialog would run
  before a consumer's `preventDefault`. A client router that prevents the click closes the drawer
  through the Navigation API's `navigate` instead; without that API the app closes it from its router.
- **T4, label and openable**: a drawer whose Region has no `label` throws `AppShellError`
  `missing-label`; `cleanLayout` drops drawer docks of regions that are not openable.
- **T4, expansion**: after PR #126's review fixes, `expanded()` (open and visible) is the one rule for
  the Trigger's `aria-expanded`, drawers included; `drawerElementId` uses the escaped id encoding.
- **T4, tidying pass**: F12–F30, F32–F34 and F37 of the `port/app-shell` gate are fixed here in their
  own commit; F2 was fixed on `port/app-shell` after CodeRabbit raised it.
- **PR #126 review, later round**: `#elementId` escapes the Root id too, and the length grammar
  accepts `rex`, `rcap`, `rch` and `ric`; the `defineAppShell` budget on `port/app-shell` rises to
  5810. The fix is merged into `port/app-shell-drawers` and `port/app-shell-moves`.
- **T5, order snapshot**: Svelte 5 runs the keyed `{#each}` reorder before `$effect.pre`, so Root
  reads the regions through `inOrder()`, which notes focus and scroll offsets when the order changes;
  a `$effect` restores them afterwards (focus only when the browser dropped it).
- **T5, open popovers**: a move that changes the DOM order closes an open popover inside a moved
  region, because Svelte moves nodes with `insertBefore`; focus and scroll survive. Documented in
  `defineAppShell`. Q46 answered: accepted as documented; using `Element.moveBefore()` once Svelte or
  browsers make it practical goes to the follow-up issue.
- **T5, written layout**: `move` and `setPresentation` write the cleaned layout of the mode captured
  at call time, worked out again when the write runs, so two quick moves inside view transitions do
  not overwrite each other.
- **T5, transitions only on swaps**: the view transition (or the `transition` function) runs only
  when a region's component changes; a move that keeps it re-places it without one.
- **T5, area types**: the area types move from `types.ts` to `area-types.ts`, re-exported, to keep
  `types.ts` under ~400 lines.
- **T5, story helper**: the "Moving regions" story's buttons live in `AppShellMoveCommands.svelte`,
  because `use()` reads context below Root.
- **T5, budget**: `defineAppShell` rises to 9670 (9201 B measured) for the move commands, the
  transition runner and the focus and scroll keeping.
- **PR #129 review**: drawer regions render in a second keyed `{#each}` after the other regions, so
  a reorder never moves an open drawer's `<dialog>` out of the top layer; a drawer's place in the
  markup does not affect reading order. Commands keep a pending layout per mode, so they apply in
  call order when a `transition` function defers the write. The generated docs show the source of a
  local component an example imports.
