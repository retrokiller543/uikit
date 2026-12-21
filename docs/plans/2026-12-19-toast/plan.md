# Headless Toast

**Branch:** port/toast-top-layer

## Goal

Port the Toast part of row 15 of `docs/plans/2026-12-09-headless-port/plan.md` from uikit-old
(`src/lib/notifications/`, local copy
`/tmp/claude-1000/s/873246964023/scratchpad/uikit-old/src/lib/notifications/`) as the kit's own
headless Toast. This replaces that plan's svelte-sonner wrapper (Q22): no peer, no vendored code.

The kit provides what a toast needs to work: a store, timers, announcements, **where the toasts sit**
and **how they stack**. Themes provide spacing, surface, colour, icons and motion.

Kept from uikit-old: the typed helpers, promise toasts, updating by id, pausing timers, stacking,
swipe, the focus hotkey, several toasters, custom content, and staying usable over a modal dialog
(Q23). Dropped: `toast.progress` and ProgressToast (Q23), and everything that is look (`richColors`,
`invert`, `theme`, `unstyled`, per-part classes and styles, pixel offsets and width, shipped icons).

## Acceptance criteria

- **Store** (`@tosic/uikit-svelte/toast`)
  - `toast(title, options?)`, `.success`, `.info`, `.warning`, `.error`, `.loading` and `.custom`
    return the toast's id. `.update(id, options)`, `.dismiss(id?)` and `.promise(...)` act on them,
    and `.toasts` lists the open ones reactively.
  - `createToaster()` makes a separate store with the same methods. It replaces `toasterId` and the
    per-toast `position`: a second place on screen is a second toaster.
  - Reusing the id of an open toast updates it and restarts its timer. Reusing the id of one that is
    closing opens a fresh toast that inherits nothing.
  - On the server, every call is a no-op that still returns an id, so no toast leaks between requests.
  - `.promise(promise | () => promise, { loading, success, error })` turns one toast from loading into
    success or error and returns the promise, with its result or rejection unchanged. With no text for
    the outcome the toast is dismissed. If a text callback throws, the toast is dismissed and the error
    goes to `reportError`.
- **Placement:** `position` is `top-start | top-center | top-end | bottom-start | bottom-center |
bottom-end` (default `bottom-end`), logical so it follows right-to-left. It works with no theme, and
  the empty parts of the viewport never block the page.
- **Stacking**
  - `layout="list"` shows the toasts one after another. `layout="stack"` (default) piles them, newest
    in front, and spreads them out on hover, on focus and by hotkey.
  - `limit` (default 3) is how many show. Older ones wait hidden and `inert` with their timers paused,
    so no toast expires unseen.
  - Both work unthemed. Themes set `--ui-toaster-gap` and `--ui-toaster-peek` and can animate, since
    each toast carries its index and measured offset as variables.
- **Timers:** `duration` (default 4000 ms, per toaster or per toast, `Infinity` to stay). They pause on
  hover, on focus within, during a swipe and while the page is hidden, and resume with the time left.
  Loading toasts never close on their own. A toast with an `action` stays until dismissed unless it
  has an explicit `duration`.
- **Closing**
  - By timer, close button, action, cancel, swipe, Escape on a focused toast, or code.
    `ondismiss({ toast, reason })` runs once, with `reason` a union of those.
  - `preventDefault()` in an action's `onclick` keeps the toast open. `dismissible: false` turns off
    the close button, swipe and Escape.
  - A closing toast is `data-state="closing"` and `inert`, and leaves when its own finite CSS
    animations end; at once when there are none. There is no hard-coded exit time.
- **Swipe** goes toward the edges the toaster sits at (a centred one only vertically). Past the
  distance or speed threshold it dismisses; otherwise it springs back. Controls inside a toast still
  work, and a drag never also clicks.
- **Accessibility**
  - The viewport is a `region` with a label. Each toast's title and description is announced once,
    politely by default or assertively with `announcement: 'assertive'`. Moving the toaster between
    layers announces nothing again.
  - `hotkey` (default `F8`, `null` for none) focuses the newest toast, from inputs too. When the
    focused toast closes, focus goes to the next one, else back to where it was.
  - Every text comes from `labels`, with English defaults. Buttons are `type="button"`, so a toast
    inside a form never submits it.
- **Modal dialogs:** toasts stay visible, clickable and focusable above an open modal, whichever opens
  first, also with nested dialogs. They return to their place when it closes or is unmounted. Escape on
  a toast does not close the dialog. Without the Popover API the toaster stays a fixed layer.
- Contracts checked by `expectContract`, structural CSS only, minimal and upwell styling, a stories
  file, generated docs and size budgets (measured × 1.05, rounded up to 10). `just check test` passes
  on every branch.

## Approach

**API shape.**

```svelte
<script lang="ts">
	import { Toaster, toast } from '@tosic/uikit-svelte/toast';
</script>

<Toaster position="bottom-end" layout="stack" limit={3} />
<button onclick={() => toast.success('Saved', { action: { label: 'Undo', onclick: undo } })}>
	Save
</button>
```

`toast` is `/* @__PURE__ */ createToaster()`: it tree-shakes away and does no work until called.
`<Toaster>` takes `toaster` (default `toast`). Options are `id`, `title`, `description`, `variant`
(the kit's `FeedbackVariant`), `loading`, `icon`, `content`, `action`, `cancel`, `duration`,
`dismissible`, `announcement`, `data` and `ondismiss`. `.error` sets `variant: 'danger'`.
Presentation follows levels 1 and 2 of the collection rule: an `item` snippet on Toaster replaces a
toast's content and gets `{ toast, dismiss }`, an `icon` snippet fills the icon, and a toast's own
`icon` or `content` wins. No icon ships with the kit.

**Top layer (T1).** `followModal` is a plain attachment in `packages/core/src/overlays/`, a smaller
`toasterTopLayer.ts`. One coordinator per document, created with the first host and gone with the
last, watches `open` on dialogs. It shows each host as `popover="manual"`, moves it into the topmost
open modal (outside one, everything is inert) and back to a marker when that closes. Hosts keep mount
order; the `z-index` token sorting goes. It moves with `moveBefore` where available and otherwise
restores focus.

**Store (T2).** Each record has an internal key besides its id, and the list is keyed by it. A reused
id therefore gets a new component while the old one finishes closing, which replaces uikit-old's
revival, pending-removal and `updated` flags. A small pausable timer is its own module.

**Announcements (T2).** Two visually hidden live regions (polite, assertive) are mounted with the
toaster and stay. A new or updated toast's title and description text is written there and cleared
afterwards. The visible list is not live, so moving or reordering it is silent.

**Placement (T2).** `toast.css` pins the viewport to the viewport edges, aligns its list by
`data-position`, and sets `pointer-events: none` on it and `auto` on the toasts. The distance to the
edge and safe areas is padding from the theme.

**Stacking and swipe (T3).** `observeResize` measures each toast. The toaster writes
`--ui-toast-index` and `--ui-toast-offset` (the block size of the toasts before it) per toast and the
front toast's size on the list. Structural CSS places the pile from those with the `translate`
property, so themes keep `transform`, `scale` and `opacity`. Swipe runs on core's `createDraggable`
and writes `--ui-toast-swipe-x` and `-y` into the same `translate`. T2 ships `layout="list"`; T3 adds
`stack` and makes it the default.

**Changes from uikit-old to know about.**

- The hotkey is `F8` instead of Alt+T: the kit's `shortcut` matches the typed character, and
  Option+T types `†` on a Mac.
- The close button shows by default (`closeButton={false}` hides it), since swipe and timers do not
  help keyboard users.
- Timers always pause on a hidden page (it was opt-in).
- `.promise` returns the promise instead of the id (pass `id` to know it), and no longer treats a
  `Response` with `ok: false` as a failure.
- `onDismiss` and `onAutoClose` become one `ondismiss` with a `reason`.

## Rules check

- `AGENTS.md: Headless`: `data-ui-toaster` and `data-ui-toast` with their parts, state in `data-*`,
  no classes. Two contracts, as a toast is checked like a nested component.
- `AGENTS.md: structural CSS`: only `toast.css`, in `uikit-structure`: position, pile placement,
  pointer events, visually hidden announcer. The gap and peek variables default to `0px`.
- `AGENTS.md: Ship cost`: no dependency, one subpath, no module-level work, new budgets explained in
  the PRs.
- `AGENTS.md: Collection component authoring`: levels 1 and 2; no manual composition.
- `AGENTS.md: Storybook` and `Generated API documentation`: one stories file with inline markup;
  descriptions on every declaration; `just docs`, never hand-edited.
- `GENERAL-6`: position, layout, variant and dismiss reason are unions.
- `GENERAL-16`: every file stays under about 400 lines.
- `GENERAL-17`: reuses `createDraggable`, `observeResize`, `shortcut` and the kit's feedback types.
- `GENERAL-18`: every criterion above has a test that fails without it.
- `GENERAL-21`: new entries only.
- `pr-size.md`: about 200, 900, 400 and under 200 code lines; each PR states its count.
- `github-stacks.md`: the four branches are one `gh stack`, registered and verified.

## Stacks

- **Stack 1**: base `master`
  1. `port/toast-top-layer`: T1
  2. `port/toast`: T2
  3. `port/toast-stack`: T3
  4. `port/toast-tidy`: T4

## Files to touch

- `packages/core/src/overlays/followModal.ts` (new), `followModal.test.ts`, `index.ts`
- `packages/svelte/src/lib/components/toast/` (new): `types.ts`, `toaster.svelte.ts`, `timer.ts`,
  `announce.ts`, `stack.svelte.ts`, `swipe.ts`, `Toaster.svelte`, `ToastItem.svelte`, `toast.css`,
  `index.ts`, tests and test hosts
- `contract/components/toaster.json`, `contract/components/toast.json`
- `packages/svelte/package.json` (`exports`, `publishConfig.exports`),
  `packages/svelte/src/lib/index.ts`, `size-budget.json`
- `apps/svelte-storybook/stories/components/Toast.stories.svelte`
- `apps/svelte-storybook/themes/{minimal,upwell}/toast.css` and each `index.css`
- `packages/svelte/docs/` (generated)

## Open questions

- ~~**How should apps create toasts?**~~ Answered: a shared `toast`, plus `createToaster()` for extra
  toasters (Q27).
- ~~**Which stacking layouts should Toaster have?**~~ Answered: both `stack` and `list`, with `stack`
  as the default (Q28).
- ~~**Should a toast with an action stay open until it is dismissed?**~~ Answered: yes, unless it has
  an explicit `duration` (Q29).

## Tasks

- [x] **T1 — `followModal` in core** (GENERAL-16, 18; AGENTS.md: ship cost) — tier: senior (DOM
      moves, focus and observer lifetime); files: `packages/core/src/overlays/`, `size-budget.json`;
      done when: tests cover a host mounted before and after a modal opens, nested modals, a modal
      closed and one removed from the DOM, focus kept across a move, two hosts in mount order, cleanup
      of the last host disconnecting the observer, and the missing Popover API; and `just check test`
      passes
- [x] **T2 — Store and Toaster with the list layout** (GENERAL-6, 16, 18; AGENTS.md: headless) —
      tier: standard; depends on: T1; done when: the store, placement, timer, closing, accessibility
      and modal criteria are tested, with SSR, and `just check test` passes
  - [x] **T2.1 — Contracts and public types** — tier: standard; files:
        `contract/components/toaster.json`, `contract/components/toast.json`,
        `packages/svelte/src/lib/components/toast/types.ts`; done when: the contract test and
        `pnpm --filter @tosic/uikit-svelte check` pass
  - [x] **T2.2 — Store and timer** — tier: standard; depends on: T2.1; files: `toaster.svelte.ts`,
        `timer.ts` and their tests; done when: ids and reuse while open and while closing, updates,
        promises (resolve, reject, missing text, throwing text callback), pause and resume with the time
        left, and no-ops on the server are tested
  - [x] **T2.3 — Components, announcer and structural CSS** — tier: senior (focus, live regions and
        modals interact); depends on: T2.2; files: `Toaster.svelte`, `ToastItem.svelte`, `announce.ts`,
        `toast.css`, `index.ts`, tests and test hosts; done when: the six positions unthemed and in
        right-to-left, `limit`, pausing, every dismiss reason, closing with and without an animation, one
        announcement per toast, the hotkey, focus return, Escape over a dialog, forms and the snippets are
        tested
  - [x] **T2.4 — Stories and themes** — tier: standard; depends on: T2.3; files:
        `Toast.stories.svelte`, both themes' `toast.css` and `index.css`; done when: the stories render in
        both themes and unthemed, including one over a modal Dialog
  - [x] **T2.5 — Wiring, budget and docs** — tier: junior; depends on: T2.4; files:
        `packages/svelte/package.json`, `packages/svelte/src/lib/index.ts`, `size-budget.json`,
        `packages/svelte/docs/`; copy: the `./toolbar` entries; done when: `just docs` leaves no
        further change and `just check test` passes
- [x] **T3 — Stack layout and swipe** (GENERAL-16, 17, 18; AGENTS.md: structural CSS) — tier: senior
      (measured layout with gestures); depends on: T2; files: `stack.svelte.ts`, `swipe.ts`,
      `Toaster.svelte`, `ToastItem.svelte`, `types.ts`, `toast.css`, both contracts, stories, themes,
      docs and budget; done when: pile and spread by hover, focus and hotkey, offsets after a toast
      resizes or leaves, `limit` in the pile, top and bottom edges, swipe by distance and by speed,
      spring back, right-to-left, controls inside a toast, and `dismissible: false` are tested, and
      `just check test` passes
- [ ] **T4 — Tidying pass** (GENERAL-17) — tier: standard; depends on: T3; files: those the deferred
      findings name; done when: every finding the gates of T1–T3 deferred as tidying is fixed and
      `just check test` passes
- [ ] **Review** — `workflow:review` passes on each branch, CodeRabbit has finished on each pull
      request with every thread answered, and deferred rare faults are in one follow-up issue

## Deviations

- **T2.1:** the Toaster's root is the element that moves into an open modal, so `class`, `data-position`
  and theme selectors keep applying there. A part named `place` is the wrapper that stays. The live
  regions sit inside the root, since everything outside an open modal is inert and is not announced.
- **T2.1:** a toast is announced politely or assertively, never silently. The promise texts may be a
  string, toast options, or a function that returns either; a function that returns nothing dismisses
  the toast. `labels` holds the region's name, the close button's name and the loading text.
- **T2.2:** with no Toaster mounted, a dismissed toast leaves the list at once; when the last Toaster
  unmounts, closing toasts leave with it. An `ondismiss` that throws goes to `reportError` and the toast
  still closes. The store's calls are untracked, so they are safe inside an `$effect`.
- **T2.2:** every helper but `loading` turns loading off when it reuses an id. Options given only in a
  promise's `loading` end with that phase. Durations above what a browser timer can hold never end.
- **T2.3:** `toaster.svelte.ts` is named `store.svelte.ts`, since its generated types would differ from
  those of `Toaster.svelte` only in case. `interaction.svelte.ts` (hover, focus, page visibility),
  `exit.ts` and `labels.ts` are extra files.
- **T2.3:** this branch documents only what it ships: `layout` is `'list'` alone, with no `'swipe'`
  reason. T3 widens both, makes `stack` the default and adds `data-expanded`.
- **T2.3:** a toast that `limit` hides is announced when it opens, not when it shows. An update is
  announced only when its title or description changed. `item` and `content` replace the title and
  description; the icon and buttons stay. A loading toast never times out, also with a `duration`.
- **T2.3:** a close by mouse moves focus to the next toast without holding the timers; a close by
  keyboard holds them. Escape on a toast that is not dismissible does nothing, and does not reach a
  dialog around it.
- **T2.4:** it adds the `./toast` package export, planned for T2.5, since the stories import it.
- **T2, size:** `port/toast` stays one pull request, over the usual limit: about 1,600 code lines, or
  2,015 with the stories file. It was estimated at 1,250 to 1,350 when the person chose to keep the
  plan's branches, since splitting off the store needed a branch outside this plan (Q30, Q31).
- **T2.4:** the stories that open toasts have play functions, since the accessibility check runs after
  them and otherwise sees no toast. They put `Toast.stories.svelte` at about 418 lines, slightly over
  the usual 400, because a component keeps one stories file.
- **T2, after the review:** `promise()` returns a promise with the same result or reason, not the same
  object. A failure that no toast showed reaches `unhandledrejection` unless the caller handles it; on
  the server it counts as handled when `error` was given. The latest `promise()` call with an id owns
  the toast. An empty outcome text dismisses it.
- **T2, after the review:** when an update removes the focused element of a toast that stays, focus
  goes to the toast itself. A toast closed before it rendered leaves at once.
- **T2, after the review:** `promise.ts` is an extra file, split from `store.svelte.ts`. The contract of
  this branch lists only the `list` layout; T3 adds `stack` and `data-expanded`.
- **T2, after the review:** a `promise()` call that reuses an open toast drops what the earlier
  `promise()` call set, except what was changed since, and its loading phase inherits no variant. Any
  other call that reuses an id merges its options, as before. An action that updates its toast and lets
  it close passes focus on like any other close.
- **T3:** hidden and closing toasts do not count in the pile, so the others close up at once; a closing
  toast keeps its last place and leaves from there. The front toast's size is written on each toast, not
  on the list, for the same reason. Toasts also carry `data-front`, `data-expanded`, `data-swiping` and
  `data-swipe-direction`.
- **T3:** the content of a piled toast is transparent in the structural CSS, since without a theme the
  texts would show through each other. Themes keep `opacity` of the toast itself.
- **T3:** a mouse drag on text selects it instead of swiping; touch and pen always swipe. A press on a
  label or another focusable element never starts a swipe. An image swipes, unless it is draggable or
  in a link.
- **T3:** when the toast under the mouse closes, the pile stays spread and the timers held until the
  others have taken their places, so several can be closed in a row.
- **T3, after the review:** a closing toast stays shown or hidden as it was, so one that waited beyond
  the limit leaves at once, and a newer toast no longer cuts an exit short. Hover is kept per pointer
  and swipes per toast.
- **T3, after the review:** `DialogBase` closes on an outside click only when both the press and the
  release are on the backdrop itself, not on something inside the dialog that lies outside its box,
  such as a toast. This also goes for Sheet and CommandPalette.
