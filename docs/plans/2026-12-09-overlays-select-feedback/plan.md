# Overlays, select and feedback

**Branch:** port/overlays-dialog

## Goal

Port rows 9–11 of `docs/plans/2026-12-09-headless-port/plan.md` from uikit-old
(`retrokiller543/uikit-old` @ d049a69; local clone `/tmp/claude-1000/s/873246964023/scratchpad/uikit-old`)
as headless Svelte components:

- **Row 9, overlays:** Dialog, ConfirmDialog (from AlertDialog), Sheet (from Drawer), Popover, Menu.
- **Row 10, select:** Select (native), and Combobox merged from Combobox, Picker and MultiSelect.
  This also fixes `effect_update_depth_exceeded`.
- **Row 11, feedback:**
  - Callout (from InlineAlert)
  - Banner (from Alert)
  - QueryState (from AsyncState)
  - EmptyState
  - ValidationSummary
  - Skeleton

The rows are split into nine PRs of about 500–1000 code lines (tests and docs excluded), in three
stacks: overlays, select and feedback.

## Acceptance criteria

- Every component listed has:
  - a contract (`contract/components/<kebab>.json`) checked by `expectContract` in its tests;
  - its own subpath;
  - a size budget, set by hand at measured × 1.05 and rounded up to tens;
  - an inline stories file;
  - upwell theme styling;
  - complete generated docs.
- No component ships look. Structural CSS lives in `@layer uikit-structure`, in its own file, and
  only where behaviour needs it.
- Collection components (Menu, Select, Combobox, ValidationSummary) follow the authoring rule: levels 1 and 2,
  with behaviour driven by a model rather than by the data prop.
- Combobox covers what Combobox, Picker and MultiSelect did:
  - select-only single;
  - editable single, with custom values;
  - multiple, searchable or not.

  Options never register through effects, so `effect_update_depth_exceeded` cannot occur. A test
  proves this with many options that change while the combobox is open.

- `just check test` and the Storybook build pass on every branch.

## Approach

Each component follows the same patterns as the merged components on master:

- **Contract and parts:**
  - `data-ui-*` parts with state in `data-*`, listed in the component's contract;
  - `class` and rest attributes go to the root, or the documented element;
  - `$props.id()` for ids.
- **Authoring and props:**
  - `SnippetOrLabel` / `AccessibleName` from `utils`, and `DataDrivenAuthoring` from `authoring.ts`;
  - change events as interfaces;
  - bindables use `$bindable()` with an untracked default copy, never a non-constant fallback
    (see #40).
- **Stories and docs:**
  - stories inline with `asChild`, under `Components/<Name>`;
  - docs through `@component` and declarations with `@default`.

What uikit-old drops in the port:

- `<style>` blocks;
- `--ui-*` variables;
- look props such as `maxWidth` / `maxHeight`; sizes and variants become `data-*` attributes.

**Overlays**

- **Dialog:**
  - A native `<dialog>` opened with `showModal()`, with a bindable `open`.
  - The `trigger` snippet receives `{ attachment, open }`. The attachment wires `aria-haspopup="dialog"`,
    `aria-expanded`, `aria-controls` and the click onto the consumer's own button.
  - `title` (`SnippetOrLabel`, required) names the dialog through `aria-labelledby`; `description`
    goes through `aria-describedby`. `body` and `footer` receive `{ close }`.
  - Options: `closeOnEscape`, `closeOnOutside`, `restoreFocus`, and `preventScroll` (core
    `lockDocumentScroll`).
  - Events: `onopenchange`, `onrequestclose` (cancelable) and `onclose`, each with a source.
  - `size` is set as `data-size`.
  - It takes an internal, non-exported prop for its role and kind, so ConfirmDialog and Sheet can wrap
    it.
- **ConfirmDialog:** Dialog with `role="alertdialog"`.
  - It has confirm and cancel actions. Initial focus goes to cancel, or to confirm when the
    consumer says so.
  - `onconfirm` may return a promise; while it is pending the dialog keeps a busy state and stays
    open, and an error keeps it open.
  - It works inside a native form, the way uikit-old's NativeForm host does.
- **Sheet:**
  - A thin wrapper on Dialog with `side: 'start' | 'end' | 'top' | 'bottom'` (`data-side`).
  - Its structural CSS anchors the dialog to that edge and spans the cross axis. Inset and
    block/inline sizing are panel geometry, which counts as structural.
  - Drawer's compound parts are not ported; Sheet uses Dialog's snippets.
- **Popover:**
  - A `trigger` snippet with an attachment, and a `content` snippet with `{ close }`.
  - Positioned by `createFloatingLayer` / FloatingLayer from `packages/svelte/src/lib/floating`.
  - Options: `placement`, `offset`, `viewportPadding`, `autoFocus`, `closeOnEscape` and
    `closeOnOutside`, plus a bindable `open` and `onopenchange` with a source.
  - Focus returns to the trigger on close.
- **Menu:** data-driven `items`. Each entry is one of:
  - `{ value, label, disabled?, variant?, keywords? }`;
  - `{ type: 'separator' }`;
  - `{ type: 'group', label, items }`.

  Behaviour:
  - The `item` snippet `(item, state)` customizes an item's content only.
  - `onselect({ item, source, preventDefault })` keeps the menu open when default is prevented;
    `closeOnSelect` defaults to true.
  - It follows the APG menu button pattern: the trigger opens on Enter, Space, ArrowDown and
    ArrowUp. Inside the menu: roving focus, Home and End, typeahead on label and keywords, Escape
    and Tab close it, and focus returns to the trigger.
  - Disabled items are focusable but inert.
  - It is positioned with the floating layer.
  - Keyboard and focus logic runs from a menu model, not from `items`.
  - A menu inside a Dialog works: Escape closes the menu, not the dialog. uikit-old has a host for
    this.

**Select**

- **Select:**
  - A native `<select>` with data-driven `options`: `{ value, label, disabled? }` or
    `{ label, options }` for an optgroup.
  - Optional `placeholder`, which renders as a disabled, empty first option.
  - Bindable `value` or `defaultValue`, plus `name`, `form`, `required` and `disabled`.
  - Reset works. Level 2 is impossible natively (`<option>` holds text only), so this is
    documented.
- **Combobox**, in `components/combobox/`:
  - **Listbox model:** an internal, framework-light module owns the filtered view, the active
    option, typeahead, selection (single or multiple) and ids for `aria-activedescendant`. It is fed
    from `options`, never from child registration.
  - **Props:** `options` (`{ value, label, disabled?, keywords?, data? }`), an `option` snippet
    `(option, state)`, bindable `open`, `value` or `defaultValue`, `placeholder`, `disabled`, and
    `name` / `form` / `required`. A hidden input (or several in multiple mode) handles form
    submission and reset.
  - **Events:** `onvaluechange` receives `{ value, previousValue, option, source }`.
  - **Positioning:** the listbox is placed by the floating layer.
  - **Modes**, kept apart by the types:
    - select-only: a button with `role="combobox"`, like uikit-old's Picker;
    - `editable`: an input that filters on label and keywords, with an optional `filter` function,
      and `allowCustomValue` in single mode;
    - `multiple`: `value` is an array, the listbox stays open on select, and selected values show
      through a `selected` snippet. Values are removable when `removable` is set. `editable` plus
      `multiple` gives MultiSelect's searchable mode.
  - **Keyboard:** the APG combobox pattern.
  - **Visually hidden:** structural CSS only where needed, for the hidden input and the listbox
    scroll containment.

**Feedback**

- **Callout:**
  - `variant` (`neutral | info | success | warning | danger`) is set as `data-variant`.
  - `announcement: 'none' | 'polite' | 'assertive'` maps to `role="status"` or `role="alert"`. The
    live region is mounted before its content changes.
  - It takes `icon` and `children`.
- **Banner:** the same variants and announcement as Callout, plus `title`, `children`, `icon` and
  `actions`.
- **EmptyState:** `title`, `description`, `illustration` (decorative) and `actions`.
- **Skeleton and SkeletonText:**
  - Both live on one `./skeleton` subpath. They are placeholders built on core's skeleton
    attachment where that fits.
  - `width`, `height` and `lines` stay as props, because they mimic content geometry. `shape`
    becomes `data-shape`. Radius, line height and gap belong to the theme.
- **QueryState:**
  - It takes `state` and an accessible `label`.
  - Snippets: `pending` (with skeleton geometry from `pendingKind` / `pendingCount`), `refreshing`,
    `empty`, `error` and `children`.
  - `retainStale`, `onretry` and `retryLabel` carry over.
  - Polite announcements on completion and on error.
- **ValidationSummary:**
  - It takes `issues` (`{ targetId, message, label? }`) and an optional `issue` snippet for the
    link content.
  - Other props: `title`, `context` and `headingLevel`.
  - Links navigate through core's `errorNavigator` and report through `onnavigate`.
  - It is announced when it appears.

## Rules check

- AGENTS.md headless: contracts, `data-*` state, no class of its own, structural CSS in its own file.
- AGENTS.md ship cost:
  - one subpath per component (Skeleton and SkeletonText share one);
  - budgets set by hand;
  - no dependencies.

  The floating layer and scroll lock come from the kit itself.

- AGENTS.md collection authoring: Menu items, Select options, Combobox options and ValidationSummary
  issues are data-driven with a singular snippet, at levels 1 and 2 only. Each has a model inside.
- AGENTS.md Storybook and generated docs: inline stories per component; `just docs`.
- PR size: each task below is one PR of about 500–1000 code lines; implementers report the count.
- Files are about 400 lines at most.

## Files to touch

- `packages/svelte/src/lib/components/<kebab>/`: component, types, index, tests, test hosts.
- `contract/components/<kebab>.json`
- `apps/svelte-storybook/stories/components/<Name>.stories.svelte`
- `apps/svelte-storybook/themes/upwell/<kebab>.css`, `index.css`
- Shared lists: `packages/svelte/package.json` (both export maps), `packages/svelte/src/lib/index.ts`,
  `size-budget.json`, `packages/svelte/docs/` (generated)

## Open questions

None. Design questions that don't block a task are filed as issues.

## Tasks

Each task is one branch, worktree `.claude/worktrees/<branch without port/>`.

- [x] **T1 — Dialog and ConfirmDialog** (`port/overlays-dialog`); done when the criteria hold for
      both and the tests cover open/close sources, Escape/outside, focus restore, scroll lock,
      the busy confirm and the native-form case.
- [x] **T2 — Sheet** (`port/overlays-sheet`) — depends on: T1; done when all four sides are tested
      and the structural CSS has no look.
- [x] **T3 — Popover** (`port/overlays-popover`); done when placement, focus, Escape/outside and
      the bindable `open` are tested.
- [x] **T4 — Menu** (`port/overlays-menu`); done when the keyboard pattern, typeahead, groups,
      separators, `preventDefault`, disabled items and the in-dialog Escape are tested.
- [x] **T5 — Select, and Combobox select-only with the listbox model** (`port/select-combobox`) —
      tier: senior (the merged Combobox's model and types set the shape for T6 and T7); done when
      Select and select-only Combobox are tested, including form submission, reset and the
      no-`effect_update_depth_exceeded` test.
- [x] **T6 — Combobox editable** (`port/select-editable`) — depends on: T5; done when filtering,
      `filter`, custom values and the keyboard pattern on the input are tested.
- [x] **T7 — Combobox multiple** (`port/select-multiple`) — depends on: T6; done when array values,
      removal, searchable multiple, submission of every value and reset are tested.
- [x] **T8 — Callout, Banner, EmptyState** (`port/feedback-messages`); done when the announcement
      roles and the live-region timing are tested.
- [x] **T9 — Skeleton, QueryState, ValidationSummary** (`port/feedback-states`); done when the
      state transitions, announcements, retry, issue navigation and skeleton geometry are tested.
- [ ] **Review** — a reviewer per task passes, and findings are fixed or filed.

## Deviations

- **Floating layer on the native Popover API (new PR, `port/floating-native`).** The Popover and Menu reviews traced nesting, Escape-inside-Dialog, Tab-order and focus-loss bugs to the layer being mounted at the end of `<body>` with `document` dismissal listeners. The layer now builds on `popover` (auto for popover and menu, manual for tooltip and listbox) and renders in place. It merges first. Popover, Menu and Combobox migrate onto it during their review fixes. The Popover API is Baseline since April 2024, which fits the floor proposed in #41.
- **T5 split into two PRs**: `port/select` (Select and the form-reset helper) and `port/select-combobox` (Combobox) on top. The combined change was 1310 code lines.
- **One heading convention for in-flow feedback**: Banner, EmptyState and ValidationSummary take `title: SnippetOrLabel` and `headingLevel` (2–6, default 2) and render the heading themselves.
- **SkeletonText renamed to SkeletonLines**, with its own `data-ui-skeleton-lines` contract root, because `data-ui-skeleton-text` is core's text-run marker.
- **Dialog's preset widths moved from structural CSS to the theme.** Escape is vetoed at keydown (Chromium close watchers), and the `requestClose` fallback is restored.
- **ConfirmDialog in its own PR** (`port/overlays-confirm-dialog`, #50) above Dialog, to keep each PR near 1000 code lines.
- **T7 split into two PRs**: `port/select-split` (#61) moves Combobox into one module per concern (`ComboboxCore`, `SingleSelection`, `SelectOnlyTrigger`, `EditableText`) with no behaviour change, and `port/select-multiple` (#62) adds `MultipleSelection` on top. The combined change was 1480 code lines; the split also brings `Combobox.svelte` under 400 lines and prepares the per-mode entries #55 asks about.
- **Editable leave-commits are single-value only.** Tab after the arrow keys and blur on an exact label match commit in single mode; in multiple mode a pick toggles, so leaving the field closes without changing the values.
