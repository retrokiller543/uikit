# Dates, files, steps and media

**Branch:** port/date-picker

## Goal

Port row 13 of `docs/plans/2026-12-09-headless-port/plan.md` from uikit-old
(`retrokiller543/uikit-old` @ d049a69; local clone `/tmp/claude-1000/s/873246964023/scratchpad/uikit-old`)
as headless Svelte components:

- **DatePicker**: uikit-old's typed native date input, with its value adapters.
- **Carousel**: scroll-snap slides with previous and next, indicators, keyboard and announcements.
- **FileUploader**: one component in place of FileField, FilePicker, DropZone and FileList, with
  ScrollRegion's behaviour as an internal piece.
- **StepFlow**, in place of Wizard, and **Steps**, in place of ProgressSteps. StepFlow renders Steps
  as its progress, so the two no longer duplicate each other.

The user wants uikit-old's power with simpler internals: keep every feature, build on the kit's
existing pieces (Button, Field, `onFormReset`, `announcementAttributes`, `observeResize`,
`DataDrivenAuthoring`, `AccessibleName`), and drop what made the old code hard to follow. The
biggest drops are the manual compound modes (`Carousel.Slide`, `FileList.Item`, `Wizard.Step` and
friends), their registration, DOM-order sorting and MutationObservers, and Wizard's non-reactive
controller with its revision counter.

There are four PRs of about 500–1000 code lines (tests and docs excluded), in one stack:

1. `port/date-picker`: this plan and DatePicker.
2. `port/carousel`: Carousel.
3. `port/file-uploader`: FileUploader, with the file policy and the file-drop attachment in core.
4. `port/step-flow`: Steps and StepFlow.

## Acceptance criteria

- Every component listed has:
  - a contract (`contract/components/<kebab>.json`) checked by `expectContract`;
  - its own subpath;
  - a size budget, set by hand at measured × 1.05 and rounded up to tens;
  - an inline stories file;
  - upwell theme styling;
  - complete generated docs.
- No component ships look. Structural CSS lives in `@layer uikit-structure`, in its own file, and
  only where behaviour needs it: the Carousel scroll-snap viewport, the hidden file input, the file
  list's scroll container, and visually hidden status text. DatePicker and Steps ship none.
- Collection components (Carousel, FileUploader's list, Steps, StepFlow) follow authoring levels 1
  and 2. Behaviour is driven by a model, not by the data prop, so level 3 could be added later.
- Every behaviour uikit-old's tests covered for these components has a test here, apart from manual
  mode: the DatePicker adapters and reset, the Carousel boundaries, loop and reconciliation, the
  file type policy and its check order, focus after removing a file, StepFlow's stale async
  results, focus rules and retry after a failed finish.
- Framework-neutral logic lives in core, so the Astro port can share it: the date adapters, the
  file policy and the file-drop attachment.
- `just check test` and the Storybook build pass on every branch.

## Approach

Each component follows the merged components on master:

- `data-ui-*` parts, with state in `data-*` attributes;
- `class` and rest attributes go to the root, or to the native control where the root is one;
- `$props.id()` for ids;
- `AccessibleName` for required names, and `SnippetOrLabel` for labels;
- `DataDrivenAuthoring` from `authoring.ts`;
- change events as interfaces;
- bindables with an untracked default copy (#40), and exclusive `value` / `defaultValue`;
- every user-facing string in a `labels` prop with English defaults;
- form reset through the internal `utils/form-reset.ts` `onFormReset` (capture phase, follows
  `form=`, cleans up its timer), never a listener bound once to `element.form`;
- live regions through `announcementAttributes()` from `utils/feedback.ts`, mounted before their
  text changes;
- stories inline under `Components/<Name>`;
- docs through `@component` and declarations with `@default`.

uikit-old drops the following in the port: `<style>` blocks and `--ui-*` look variables, hard-coded
English, and every manual compound mode.

### DatePicker (`port/date-picker`)

- **The root is the native input**, `<input type="date" data-ui-date-picker>`. Every native input
  attribute is spread onto it except `type`, `value`, `defaultValue`, `min`, `max`, `oninput`,
  `onchange` and `children`. So `name`, `form`, `required`, `disabled` and `readonly` work, and so
  does Field: `<Field>{#snippet control(p)}<DatePicker {...p} />{/snippet}</Field>`.
- **Typed values:** generic `Value`, with `adapter?: DateValueAdapter<Value>` defaulting to the ISO
  string adapter and required when `Value` is not a string. `min` and `max` go through the same
  adapter. `value` (bindable; empty is `undefined`) and `defaultValue` are exclusive.
- **The adapters move to core** as `packages/core/src/date/` with a new `./date` subpath:
  `parseISODate`, `isISODate`, `isoDateAdapter`, `localDateAdapter`, `utcDateAdapter`,
  `createTemporalPlainDateAdapter(factory)` and the `ISODate`, `PlainDateLike`, `PlainDateFactory`
  and `PlainDateFields` types. The Svelte subpath re-exports them. Port uikit-old's `date.ts`
  unchanged in behaviour: strict `YYYY-MM-DD`, years 0001–9999, `RangeError`s with stable
  messages, and reversed bounds throw. The Temporal adapter never reads a global `Temporal`.
- **Events:** `oninput` and `onchange` run after the bound value is synced. Setting `value` from
  outside and a form reset emit nothing.
- **Reset:** `onFormReset` restores `value` from the input's `defaultValue`.
- **No CSS file.** The contract lists the root only.
- **Not ported, because uikit-old never had it:** a calendar popup. That is filed as an issue for
  later, not part of this row.

### Carousel (`port/carousel`)

- **API:**
  - `items: readonly CarouselItem[]` (`{ id, src, alt, caption?, width?, height?, srcset?, sizes?,
loading?, decoding? }`) with an optional `item` snippet receiving
    `(item, { id, index, count, selected })`;
  - a required accessible name;
  - bindable `value` or `defaultValue`, typed to the item ids; the initial selection is the first
    item;
  - `loop = false`, `controls = true`, `indicators = true`;
  - `labels: { previous, next, indicators, slide(i, n), status(i, n) }`;
  - `onchange` with `{ value, previousValue, index, source, originalEvent?, item, previousItem? }`,
    where `source` is `'previous' | 'next' | 'indicator' | 'keyboard' | 'scroll' | 'items'`.
  - Empty or duplicate ids and an unknown `value` throw.
- **Markup and ARIA:** root `role="region"` with `aria-roledescription="carousel"`; a viewport, a
  track, and slides with `role="group"`, `aria-roledescription="slide"`, `aria-label` from
  `labels.slide` and `aria-current` on the selected one; previous and next `<button>`s whose text is
  `labels.previous` and `labels.next` (a theme turns them into icons), disabled at the ends unless
  `loop`; an indicators group of buttons with `aria-current`; and an always-mounted polite status
  with `labels.status`.
- **Default slides:** an `<img>`, eager for the first and lazy for the rest, `decoding="async"`, and
  a `figcaption` when there is a caption.
- **Keyboard:** on the root, Left and Right (swapped in RTL, read from the viewport's computed
  `direction`), Home and End. Keys from editable descendants (`input`, `textarea`, `select`,
  contenteditable, and `role` `slider`, `spinbutton` or `textbox`) are ignored.
- **Scroll sync, simpler than uikit-old:** a selection change scrolls the slide into view (smooth
  unless reduced motion is preferred) and marks the scroll as programmatic. The selection follows
  user scrolling on `scrollend`, choosing the slide nearest the viewport centre, and programmatic
  scrolls are ignored until their `scrollend`. Where `scrollend` is missing, a short debounce of
  `scroll` stands in for it. This replaces the 600 ms fallback timer and the per-frame selection.
- **Reconciliation:** when the items change and the selected one is gone, the selection moves to
  the nearest index, with source `'items'`.
- **Structural CSS** (`carousel.css`): the viewport scrolls inline with `scroll-snap-type: x
mandatory` and `overscroll-behavior-inline: contain`; the track is a flex row; each slide is
  `flex: 0 0 100%` with `scroll-snap-align: start` and `scroll-snap-stop: always`; the status is
  visually hidden; smooth scrolling is turned off under reduced motion. Hiding the scrollbar, aspect
  ratio and control placement are theme work.
- **State:** root `data-slide-count` and `data-selected-value`; slide and indicator `data-selected`.

### FileUploader (`port/file-uploader`)

- **One native input is the form's truth:** a visually hidden `<input type="file" tabindex="-1">`
  carries `name`, `form`, `required`, `disabled`, `accept`, `multiple` and `capture`. Accepted
  files are written back to it through `DataTransfer`; where that fails, its value is cleared.
  Picked and dropped files go through the same path.
- **The file policy moves to core** as `packages/core/src/files/` with a new `./files` subpath:
  uikit-old's `validateFiles` with its check order (deny, allow, the `accept` fallback when there is
  no `fileTypes`, size, count, then `validateFile`), anchored case-insensitive globs, the rejection
  codes `type-denied`, `type-not-allowed`, `file-too-large`, `too-many-files` and `custom`, and the
  `TypeError`s for a malformed MIME pattern and for an async `validateFile`. Reasons are not English
  strings in core: core returns the code and the limit, and FileUploader turns them into text
  through `labels.reason`.
- **The file-drop attachment moves to core** as `packages/core/src/attachments/fileDrop.ts`:
  `dragenter`, `dragover`, `dragleave` and `drop` with a depth counter, accepting only drags whose
  types include `Files`, and calling `preventDefault` only for those. It reports the dragging state
  and the dropped files. The existing pointer `drag` attachment is unrelated and stays as it is.
- **API:**
  - bindable `files` (default `[]`), `accept`, `multiple = false`, `maxFiles`, `maxFileSize`,
    `fileTypes`, `validateFile`, `capture`, `disabled`, `name`, `form`, `required`;
  - `drop = true`: the root is the drop target and gets `data-dragging`;
  - the Field control props: `id` and the `aria-*` wiring go on the trigger button, the focusable
    control, so a Field label's `for` reaches it and clicking the label opens the picker; `required`
    and `disabled` go to both the button and the input;
  - `onfileschange({ files, accepted, rejected, source, event? })`, where `source` is `'pick' |
'drop' | 'remove' | 'clear' | 'reset'`;
  - an exported `clear({ focus = true })`;
  - snippets: `trigger({ props, open, disabled })` (spread `props` on your button, as Disclosure's
    trigger does; the default is a kit Button), `hint` (`SnippetOrLabel`, the drop instructions),
    and `item(file, { index, remove, removeLabel })`;
  - `labels`: `choose`, `hint`, `remove(name)`, `list`, `summary(count, bytes)`, `status(accepted,
rejected)` and `reason(rejection)`.
- **The list:** a `<ul>` of the files with name, size and a remove button named `labels.remove`,
  keyed by file identity, and an `<output>` summary of the count and total size (`Intl` compact byte
  units). After a remove, focus moves to the remove button now at the same index, or the last one,
  or the list. The rejected files of the latest change show in their own list part with their
  reasons, and the always-mounted polite status says how many were accepted and rejected.
- **ScrollRegion becomes an internal attachment**, `packages/svelte/src/lib/utils/scroll-region.svelte.ts`,
  so row 15's ActionBar can reuse it. It watches the viewport with core `observeResize` and, only
  while the content overflows, makes it a focusable, labelled region (`tabindex="0"`,
  `role="region"`, `aria-label`), so a list without remove buttons can still be scrolled by
  keyboard. Its structural CSS is `overflow-y: auto` and `overscroll-behavior: contain`; the height
  is the theme's.
- **Reset:** `onFormReset` reads the input's files again, so a prevented reset keeps them, and
  reports source `'reset'`.
- **FileField's single-file case** is `multiple={false}` inside a Field; there is no separate
  component.
- **Not ported, because uikit-old never had them:** paste, upload progress and retry. The `item`
  snippet can show progress with the kit's ProgressBar, and a story shows that.

### Steps and StepFlow (`port/step-flow`)

- **Steps** is the presentational progress list (uikit-old's ProgressSteps):
  - `steps: { id, label, description?, status }[]`, where `status` is `complete | current |
upcoming | blocked | invalid | optional`; unique non-empty ids and at most one `current`, or it
    throws;
  - a `step` snippet receiving `(step, { index, count, number, statusLabel })`;
  - `statusLabels`, `orientation = 'horizontal'`, and native `<ol>` attributes;
  - `<li>` with `aria-current="step"` on the current step, `aria-posinset` and `aria-setsize`, an
    `aria-hidden` marker part and visible status text;
  - new, for StepFlow: `onselect(id)` and a per-step `selectable` flag. A selectable step renders a
    `<button>` that calls `onselect`; the rest render text.
  - No CSS file.
- **StepFlow** is the wizard (uikit-old's Wizard), generic over its `State` and step ids:
  - `state` (bindable, optional), `initialStep`, a required accessible name, `labels` (back,
    continue, finish, pending, completed, progress, empty, the error fallbacks and
    `stepCount(i, n)`), `onstepchange({ current, previous, source })` with `source` `'next' |
'previous' | 'goTo' | 'eligibility'`, and `oncomplete(state)` that may return a promise;
  - `items: StepFlowStep[]`, each `{ id, label, description?, content: Snippet<[scope]>,
when?(state), validate?(state) }`, where `validate` returns `true` or `{ message, focusId? }`,
    or a promise of either;
  - snippets `item(step, scope)` for the progress item and `actions(scope)` for the buttons;
  - the scope: `state`, `setState`, `current`, `steps`, `next()`, `previous()`, `goTo(id)`,
    `canPrevious`, `canNext`, `pending`, `completed` and `error`.
- **One runes model**, `step-flow-model.svelte.ts`, in the style of `TabsModel`. It holds the
  current step, `pending`, `error`, `completed` and one invalidation token. The token is bumped by
  any state change, step-list change, navigation or destroy, and an async result is applied only if
  the token it started with is still current. That replaces uikit-old's generation counter,
  version snapshots, route deep-compare and validator cache.
- **Behaviour kept from uikit-old:**
  - linear navigation: `next` validates, `previous` does not, `goTo` reaches only earlier eligible
    steps;
  - `when(state)` hides steps, and a current step that becomes ineligible falls back to the first
    eligible one with source `'eligibility'`;
  - `next` first runs native `checkValidity` / `reportValidity` on the active panel's controls,
    skipping nested StepFlows, then `validate`, then on the last step `oncomplete`; a thrown
    validator or rejected completion becomes an error and the user can retry;
  - one operation in flight; the buttons are kit Buttons with `loading` while pending, and the root
    has `aria-busy`;
  - after a step change, focus moves to the new panel (`<section tabindex="-1" aria-labelledby>`);
    on an error, to the `focusId` element if it is inside the active panel, otherwise to the error
    element, which the panel's `aria-describedby` references; corrective focus when the focused step
    disappears;
  - an always-mounted polite status with `labels.pending` and `labels.completed`;
  - the progress is Steps inside `<nav>`, labelled `labels.progress`, listing the eligible steps;
    earlier steps are selectable and call `goTo`;
  - no `<form>`; the buttons are `type="button"`, and apps call `scope.next()` from their own
    submit;
  - the empty message when no step is eligible.
- **Structural CSS** (`step-flow.css`): the visually hidden status only.

## Rules check

- AGENTS.md headless: parts and state in contracts, checked by `expectContract`; no classes of their
  own; DatePicker and Steps ship no CSS.
- AGENTS.md structural CSS: only scroll-snap, the hidden input, the scroll container and hidden
  status text, in `@layer uikit-structure`, one file per component.
- AGENTS.md ship cost: the core logic is on its own subpaths (`./date`, `./files`, and `fileDrop` in
  `./attachments`); no runtime dependencies; each component on its own subpath with a budget.
- AGENTS.md collection authoring: levels 1 and 2 through `DataDrivenAuthoring`; the manual modes
  are dropped and behaviour stays in models.
- AGENTS.md Storybook: one inline stories file per public component.
- AGENTS.md generated docs: `just docs` after each component; every declaration described.
- File size: about 400 lines per file in every language; split the models and types where needed.
- PR size: about 500–1000 code lines per PR, up to 1150; the count goes in each PR body.
- GitHub stacks: the four PRs are one stack.

## Files to touch

- `packages/core/src/date/`, `packages/core/src/files/`, `packages/core/src/attachments/fileDrop.ts`,
  and `packages/core/package.json` exports.
- `packages/svelte/src/lib/components/{date-picker,carousel,file-uploader,steps,step-flow}/`.
- `packages/svelte/src/lib/utils/scroll-region.svelte.ts`.
- `contract/components/{date-picker,carousel,file-uploader,steps,step-flow}.json`.
- `packages/svelte/src/lib/index.ts`, `packages/svelte/package.json`, `size-budget.json`.
- `apps/svelte-storybook/stories/components/<Name>.stories.svelte` and
  `apps/svelte-storybook/themes/upwell/<name>.css`, imported in `index.css`.
- `packages/svelte/docs/` (generated).

## Open questions

None blocking. Calls made here that the user can overrule:

1. DatePicker stays a native input with typed adapters, as in uikit-old. A calendar popup is a new
   feature, filed as an issue.
2. Steps stays a public component, and StepFlow renders it, rather than folding ProgressSteps away.
   That keeps the standalone progress list (order tracking and the like) without duplicate code.
3. FileUploader's Field wiring goes on the trigger button, not the hidden input.
4. Paste, upload progress and retry are not added; a story shows progress through the `item`
   snippet.

## Tasks

Each task is one branch, worktree `.claude/worktrees/<branch without port/>`. T2–T4 can run in
parallel from T1's branch; the lead restacks them in order and reconciles the shared list files.

- [x] **T1 — DatePicker** (`port/date-picker`). Done when:
  - the adapters' validation, immutability and Temporal factory rules are tested in core;
  - `bind:value`, the callbacks, `FormData`, `min`/`max`, `readonly`/`disabled`, a `form=` form,
    reset without events and SSR throws are tested.
- [ ] **T2 — Carousel** (`port/carousel`). Depends on: T1. Done when:
  - the roles, names, `aria-current`, eager and lazy images and captions are tested;
  - previous, next, indicators, loop, disabled ends, keyboard with RTL, ignored editable keys,
    `onchange` payloads and sources, and reconciliation after removing the selected item are tested;
  - selection following a user scroll, and a programmatic scroll not selecting other slides, are
    tested.
- [ ] **T3 — FileUploader** (`port/file-uploader`). Depends on: T1. Done when:
  - the policy's glob matching, check order and `TypeError`s are tested in core, and so is
    `fileDrop`;
  - pick and drop through one path, `FormData` holding only accepted files, the `DataTransfer`
    fallback, `clear()`, reset and prevented reset, `disabled`, Field wiring, focus after remove,
    the rejected list and the status text are tested;
  - the list becomes a focusable region only while it overflows.
- [ ] **T4 — Steps and StepFlow** (`port/step-flow`), tier: senior. Async invalidation and focus
      rules make the model the hardest part of the row. Depends on: T1. Done when:
  - Steps' semantics, statuses, labels, validation and selectable steps are tested;
  - the model's navigation, eligibility fallback, native-then-custom validation, single flight,
    stale results after a state or step change, completion once with retry, and destroy are tested;
  - focus after a step change, on an error, and after the focused step disappears, the status
    text, nested StepFlows, no form submission and SSR are tested.
- [ ] **Review**: a reviewer per task passes, and findings are fixed or filed.

## Deviations
