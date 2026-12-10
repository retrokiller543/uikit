# Headless port of @tosic/uikit

Port uikit-old (`retrokiller543/uikit-old`, commit d049a69) into this repo as a headless base:
behaviour, accessibility and markup only. upwell is a local test theme, not a target look.

## Decisions

- **Structural CSS only (option B).** Packages ship a small stylesheet in the `uikit-structure`
  layer holding what behaviour needs (positioning, hidden-until-ready, scroll containment, panel
  sizes, visually-hidden). No colour, spacing, type, radius, shadow or timing. Every cosmetic
  declaration and every `--ui-*` fallback is dropped during the port.
- **Merge while porting.** Overlapping components are ported once, as the merged upwell component
  (table below), never ported separately and merged later.
- **Svelte and core first.** Astro and gpui wait until the Svelte kit is ported.
- **Framework-free code goes to core.** Attachments are plain `(element) => cleanup` functions and
  move to `@tosic/uikit-core` with their own `Attachment` type; the Svelte package re-exports them.
  Only code that needs Svelte (snippets, runes, `svelte/reactivity`) stays in `@tosic/uikit-svelte`.
- **Styleability test.** `apps/svelte-storybook` gets a local upwell theme translated from upwell-rs/ui
  `bundle.css`. Anything that is awkward to style there is a contract bug, fixed in the component.

## Ship cost

An app pays only for what it imports. This outranks porting convenience: when a uikit-old piece is
heavy, it is cut, made optional or rewritten small, never carried over as is.

- **No runtime dependencies** in core or svelte. Third-party code is an optional peer behind its own
  subpath (`/graph` for `@xyflow/svelte`, `/toast` for svelte-sonner, `/virtual` for TanStack), so apps that don't import it never
  install or bundle it.
- **Tree-shakable by construction.** `sideEffects: false` (CSS files excepted), one subpath per
  component, no module-level work, no registries that pull siblings in.
- **CSS per component.** Each component's structural rules sit in its own file next to it, imported
  only with that component; there is no all-components stylesheet.
- **A size budget in CI.** `scripts/size.mjs` bundles each public entry alone (minified, brotli) and
  fails when one grows past its budget in `size-budget.json`. A PR that raises a budget says why.
- **Third-party pieces from uikit-old:**

| Piece            | uikit-old                                         | Decision                                                                                                                                                                                                           |
| ---------------- | ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Toasts           | svelte-sonner runtime dep + ~2,800 vendored lines | Kept for now. svelte-sonner becomes an optional peer behind `@tosic/uikit-svelte/toast`, so apps without toasts never install or bundle it. Replacing it with our own is a separate project, not part of this port |
| Skeleton capture | boneyard-js runtime dep                           | Dropped: BoneyardSkeleton and `boneyard/vite` are not ported. The kit's own skeleton attachment and Skeleton stay                                                                                                  |
| Virtualisation   | `@tanstack/svelte-virtual` optional peer          | Kept as an optional peer behind its subpath. Any own implementation waits until tests cover the virtual views well enough to compare before and after                                                              |
| Graph            | `@xyflow/svelte` optional peer                    | Kept as an opt-in subpath                                                                                                                                                                                          |

## Merges

| New component                                                    | From uikit-old                            |
| ---------------------------------------------------------------- | ----------------------------------------- |
| Select (native)                                                  | Select                                    |
| Combobox (single, multi, non-editable picker mode)               | Combobox, Picker, MultiSelect             |
| Callout, Banner, QueryState                                      | InlineAlert, Alert, AsyncState            |
| OptionCard                                                       | ChoiceCard, SelectableCard                |
| Table, DataView, FilterBar, Pagination over one collection model | Table, DataTable, Collection/*, FilterBar |
| Skeleton                                                         | Skeleton (BoneyardSkeleton dropped)       |
| FileUploader                                                     | FileField, FilePicker, DropZone, FileList |
| Accordion (Disclosure stays as the primitive)                    | Disclosure                                |
| Sheet                                                            | Drawer                                    |
| Tag                                                              | Chip, FilterChip                          |
| ConfirmDialog                                                    | AlertDialog                               |
| StepFlow                                                         | Wizard, ProgressSteps                     |
| SplitPane                                                        | PanelGroup                                |
| CommandPalette                                                   | CommandMenu                               |
| Separator                                                        | Divider                                   |
| ActionBar                                                        | FloatingActionBar                         |
| Card (link mode)                                                 | Card, CardLink                            |

## Stack

One PR per row, each 500–1000 code lines (tests and docs excluded), stacked in order. Each builds
and passes `just check test` on its own.

| #   | Branch                    | Contents                                                                                                                                                                               |
| --- | ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | `port/plan`               | this plan                                                                                                                                                                              |
| 2   | `port/core-dom`           | core: floating `position`, scroll lock, plain attachments (autofocus, focusWithin, observeResize, observeIntersection, shortcut, hoverIntent, errorNavigator), Vitest browser setup    |
| 3   | `port/size-budget`        | `scripts/size.mjs` and `size-budget.json`, run by `just check`                                                                                                                         |
| 4   | `port/core-interaction`   | core: drag, skeleton attachment, framework-free parts of the virtualisation glue                                                                                                       |
| 5   | `port/svelte-foundation`  | svelte toolchain (svelte-check, Vitest browser, svelte-package), authoring types, `uikit-structure` stylesheet, FloatingLayer, tooltip, sortable; fix the floating-layer test failures |
| 6   | `port/storybook`          | storybook app, upwell test theme scaffold, docs generator                                                                                                                              |
| 7a  | `port/primitives-status`  | component contract format and `expectContract`, Separator, Spinner, Badge, Meter, ProgressBar                                                                                          |
| 7b  | `port/primitives-actions` | Button, Toggle, Card (with CardLink's link mode)                                                                                                                                       |
| 7c  | `port/primitives-forms`   | Field (with Input), Textarea, Checkbox, Switch                                                                                                                                         |
| 8   | `port/choices`            | RadioGroup, CheckboxGroup, ToggleGroup, OptionCard                                                                                                                                     |
| 9   | `port/overlays`           | Dialog, ConfirmDialog, Sheet, Popover, Menu                                                                                                                                            |
| 10  | `port/select`             | Select, merged Combobox; fix `effect_update_depth_exceeded`                                                                                                                            |
| 11  | `port/feedback`           | Callout, Banner, QueryState, EmptyState, ValidationSummary, Skeleton                                                                                                                   |
| 12  | per component             | Disclosure, Accordion, Tabs (close, reorder, actions, indicator), Breadcrumbs, Nav, PageHeader, Tag (from Chip and FilterChip)                                                         |
| 13  | per component             | DatePicker, FileUploader (with internal ScrollRegion), StepFlow, Carousel                                                                                                              |
| 14  | per component             | collection model with Table, DataView, FilterBar, Pagination and the `/virtual` subpath; designed first in its own issue                                                               |
| 15  | per component             | CommandPalette, Toast (`/toast` subpath, svelte-sonner optional peer), ActionBar, Toolbar                                                                                              |
| 16  | per component             | SplitPane, AppShell (#44), Graph (`/graph` subpath)                                                                                                                                    |

Rows 12–16 each become one stack, planned in their own plan file when the row starts. Icon is not
ported, and internal StableRegion is dropped (QueryState does without it).

## Done when

- Every component from uikit-old is ported or merged, with its tests passing in CI.
- No `<style>` block in any component; the only shipped CSS is `uikit-structure`.
- The upwell test theme styles every component without `!important` or structural overrides.
- Every public entry is within its size budget, and core and svelte have no runtime dependencies.
