# Astro package: foundation and static-first components

**Branch:** feat/astro-foundation

## Goal

Start `@tosic/uikit-astro`: static HTML first, with small, focused scripts where
they make a component better. It renders the same contract as the Svelte package, so one theme styles both, and shares
framework-free code through core.

This plan delivers the toolchain, an Astro Storybook and 28 components that are mostly markup. How
much JavaScript a component ships is a judgement made per component and in review: there is no
zero-script goal, no budget and no test that counts it. Components built around interaction come in
later plans (see Roadmap). Graph stays last.

## Acceptance criteria

- `@tosic/uikit-astro` works on Astro 7.5.3 or later, with one subpath per component and no runtime
  dependency outside the kit.
- The components listed in T2 and T4 to T6 render their contract's markup and pass `expectContract`.
- `apps/astro-playground` builds with `astro build` using every component, and a page carries the
  styles and scripts of the components it uses, not of the others.
- Content is readable and forms can be filled in and submitted from the HTML alone; scripts add to it.
- Scripts also work for markup added later, by `<ClientRouter />` or a server island.
- Wrong prop combinations fail `astro check`; missing required slots throw while rendering.
- Every component has stories in `apps/astro-storybook`, run as tests with axe set to `error`. Both
  Storybooks use the same themes, and the Svelte one shows the Astro one in its sidebar.
- The Svelte package's public API and rendered markup do not change.
- `just check test` passes on every branch, and CI runs the new package without a new job.

## Approach

### Tested before planning

A throwaway project with Astro 7.5.3, Vitest 5.1.2, Storybook 11.1.0 and
`@storybook-astro/framework` 2.1.0 showed:

- Prop unions and generics are enforced by `astro check` (`type Props<Item extends Base = Base>`).
- A function child of the default slot receives arguments through
  `Astro.slots.render('default', [...])`. A function inside `<Fragment slot="x">` receives none.
- A component passed as a prop (`item={Row}`) is typed against the item, extra fields included.
- `astro build` leaves out CSS and scripts of components that are exported but not used.
- Astro hands `slot` to a component as a prop, so spreading the rest puts `slot="x"` in the HTML.
- Container tests run in Vitest's `node` environment, and happy-dom parses their output.
- Storybook builds, and its stories run in Chromium with `@storybook/addon-vitest`.

### Component conventions

- **Files:** `packages/astro/src/components/<name>/` holds `<Name>.astro`, `types.ts`, `index.ts`
  and `<Name>.test.ts`; structural CSS sits beside them. Published as source, as Astro recommends.
- **Imports:** `import { Badge } from '@tosic/uikit-astro/badge'`. No root entry: Astro applies the
  CSS of every imported component, so a barrel could cost CSS in dev.
- **Content:** what is a snippet in Svelte is a named slot with the same name; `children` is the
  default slot. Where Svelte accepts a string or a snippet, Astro accepts a prop or a slot of that
  name. Giving both, or neither when it is required, throws `Error('<Component>: ...')`.
- **Templates (authoring level 2):** a template is a component passed as a prop under the Svelte
  name: `item={Row}`. It receives the same data as the snippet, as named props.
- **Field** passes its wiring to a function child:
  `<Field label="Email">{(control) => <Input type="email" {...control} />}</Field>`.
- **Attributes:** the rest goes to the same element as in Svelte, without `slot`. Markers are written
  `data-ui-x=""`, which avoids issue #42.
- **Values are initial values.** There is no `value`/`defaultValue` pair and there are no callbacks:
  `value`, `checked` and `open` say what the server renders.
- **Scripts** sit in the component's own `<script>`, which Astro bundles once per page and only where
  the component is used. They reuse core attachments through one internal helper,
  `enhance(selector, attachment)`: it attaches to matching elements, watches the document for added
  and removed ones, and runs the cleanup. Apps listen to native or bubbling custom events.
- **State the browser already tracks is not copied** into an attribute that a script must keep current: no
  `data-state` on Checkbox, Switch, RadioGroup and CheckboxGroup, no `data-placeholder` on Select.
  Themes use `:checked` and `:has()`; the test themes already do, except for the Select placeholder.
- **Ids** come from `uid(Astro.request, name)`: a counter per request, so a page builds to the same
  HTML each time. A server island is a separate request on the same page, so there the id gets a
  random prefix. An `id` or `controlId` prop always wins.

### Differences from Svelte

| Component | In Astro |
|---|---|
| Button | `loading` acts as in Svelte: a small script ignores clicks while `data-loading` is set, so an app's own script can switch it on and off |
| Tag | `removeLabel` adds the remove button; the app listens to its native click and removes the tag, as in Svelte |
| Steps | a step with `href` is a link; no `selectable` or `onselect` |
| ValidationSummary | a small script moves focus to the invalid control with core's `createErrorNavigator`; without it the links still jump there |
| Checkbox | a small script applies `indeterminate`, which HTML cannot express |
| CheckboxGroup | a small script applies `required` ("at least one"), as Svelte does; the announcement question stays in #34 |

### Shared code

- `@tosic/uikit-core/markup` (new) gets the framework-free pieces both packages need:
  `announcementAttributes` and its types, `validateIds`, `resolveCurrentId`, `validateSteps`,
  `defaultStatusLabels`, `AccessibleName`, and the item and variant types without snippets. The
  Svelte files re-export them, so its API stays.
- `packages/contract` gets `./testing` with `expectContract`, moved from the Svelte tests.
  `packages/svelte/src/lib/test/contract.ts` re-exports it, so its 77 users stay as they are.
- `apps/storybook-themes` (new, private) holds both test themes and `applyTheme`, moved with
  `git mv` from the Svelte Storybook.
- Structural CSS moves to core under `./structure/<name>.css` where both packages need the same
  rules (Card, Spinner, Skeleton).

### Checks

- `pnpm size` cannot bundle `.astro` files. The playground test builds the site instead
  and checks that every page renders. It does not measure scripts.
- `astro check` needs TypeScript 5 or 6, so the package uses `catalog:ts6`, like Svelte.

### Roadmap

Direction only; each gets its own plan.

1. **Native elements with a small script:** Disclosure and Accordion on `<details>`, Dialog,
   Sheet and ConfirmDialog on `<dialog>`, Popover on `popover`, plus Nav, OptionCard, Banner
   dismissal. Pagination, Table and FilterBar as links and GET forms on core's URL codec.
2. **Controllers**, built on core attachments:
   Menu, Tabs, Combobox, Carousel, Toast, Tooltip, FileUploader. The framework-free models move from
   Svelte to core as they are needed.
3. **App-like parts:** AppShell, SplitPane, CommandPalette, DataView. First decide per component
   whether Astro needs its own or should use the Svelte one as an island.
4. **Generated docs** for the Astro package, as Svelte has. Until then: README, `@component`-style
   comments, typed props and Storybook autodocs.

## Rules check

- GENERAL-1: tests cover empty lists, missing slots, `value={0}` and empty strings.
- GENERAL-4: `enhance` runs an attachment's cleanup when its element leaves the document.
- GENERAL-2: missing required content throws instead of rendering a hole.
- GENERAL-3: the kit's convention is `Error` with a component prefix for developer mistakes; kept.
- GENERAL-6: variants and states are union types.
- GENERAL-7: only output of `Astro.slots.render` goes through `set:html`; props are always escaped.
- GENERAL-11 (manual): approving this plan approves these dependencies. Peer: `astro`. Development:
  `astro`, `@astrojs/check`, `happy-dom`, `prettier-plugin-astro`, `@storybook-astro/framework`,
  `@storybook/builder-vite`.
- GENERAL-16: files stay below about 400 lines.
- GENERAL-17: shared code moves to core, not copied.
- GENERAL-18 (manual): every component ships with tests.
- GENERAL-21 (manual): v0, already decided: breaking changes are free. Svelte's API stays anyway.
- AGENTS.md, Headless: no look, no own `class`; CSS only in `uikit-structure`.
- AGENTS.md, Ship cost: no runtime dependencies; `sideEffects` lists CSS only.
- AGENTS.md, Storybook: `apps/astro-storybook`, one stories file per component, joined with `refs`.

## Stacks

- **Stack 1**: base `master`
  1. `feat/astro-foundation`: T1, T2
  2. `feat/astro-storybook`: T3
  3. `feat/astro-content`: T4
  4. `feat/astro-structure`: T5
  5. `feat/astro-forms`: T6
  6. `chore/astro-tidy`: T7

## Files to touch

- `packages/core/src/markup/`, `packages/core/package.json`, `size-budget.json`
- `packages/contract/src/testing.ts`, `packages/contract/package.json`
- `packages/astro/`: `package.json`, `tsconfig.json`, `vitest.config.ts`, `src/internal/`,
  `src/components/<name>/`
- `packages/svelte/src/lib/`: only files whose code moves, which become re-exports
- `apps/storybook-themes/`, `apps/astro-storybook/`, `apps/svelte-storybook/`, `apps/astro-playground/`
- `pnpm-workspace.yaml`, `.prettierrc.json`, `.prettierignore`, `.gitignore`, `justfile`, `README.md`,
  `AGENTS.md`

## Open questions

None

## Tasks

- [x] **T1 — Shared code in core and contract** (GENERAL-17) — tier: standard;
  files: `packages/core/src/markup/`, `packages/core/package.json`, `packages/contract/`,
  `packages/svelte/src/lib/`, `size-budget.json`;
  move the pieces named under "Shared code" except themes and CSS, with `git mv` where a whole file
  moves; the Svelte files become re-exports; core unit tests for each function; run
  `just size-update` and `just docs`;
  done when: `just check` and `pnpm -r --if-present test` pass, and no Svelte test changed
- [x] **T2 — Astro package toolchain with Badge and Separator** (GENERAL-1, GENERAL-7) — tier: senior
  (sets the pattern every later component copies); depends on: T1;
  files: `packages/astro/`, `pnpm-workspace.yaml`, `.prettierrc.json`, `.gitignore`,
  `apps/astro-playground/`;
  adds `src/internal/ids.ts` (`uid(request: Request, name: string): string`), `src/internal/slots.ts`
  (required, and prop-or-slot content), `src/internal/attributes.ts` (rest without `slot`),
  `src/internal/enhance.ts` (`enhance<T extends Element>(selector: string, attachment: Attachment<T>): void`)
  and `src/test/render.ts` (container to happy-dom); `check` runs `astro check`, `test` runs Vitest
  through `getViteConfig`; `enhance` is tested in Chromium; the playground builds one
  page per component plus one with all, and its test checks that each page renders and has only the
  styles of the components on it;
  done when: ids are unique in a page and equal across two builds, a nested `slot` never reaches the
  HTML, `enhance` attaches to added elements and cleans up removed ones, a type test fails on a wrong
  variant, and `just check test` passes
- [x] **T3 — Astro Storybook and shared themes** (AGENTS.md: Storybook) — tier: senior (new
  framework, moves files used by the Svelte app); depends on: T2;
  files: `apps/storybook-themes/`, `apps/astro-storybook/`, `apps/svelte-storybook/`, `justfile`,
  `.prettierignore`, `README.md`, `AGENTS.md`;
  the theme moves with `git mv`; Svelte-only theme tests stay in the Svelte app; the same toolbar,
  a11y and Vitest setup as `apps/svelte-storybook`; port 6007; `refs` in the Svelte app for
  development; `just storybook-astro`; stories for Badge and Separator, and an index test that every
  subpath has a stories file;
  done when: both Storybooks build, story tests pass in both, and switching theme, scheme and
  palette works in the Astro one
- [x] **T4 — Content components** (GENERAL-1, GENERAL-18) — done when: contract tests, stories and
  the playground build pass for all of them
  - [x] **T4.1 — Callout, Banner, EmptyState, PageHeader** — tier: standard; depends on: T3;
    files: `packages/astro/src/components/{callout,banner,empty-state,page-header}/`, their stories;
    done when: `pnpm --filter @tosic/uikit-astro test` passes
  - [x] **T4.2 — Spinner, ProgressBar, Meter, Skeleton, SkeletonLines, Tag** — tier: standard;
    depends on: T3; files: `packages/astro/src/components/{spinner,progress-bar,meter,skeleton,tag}/`,
    their stories, `packages/core/src/structure/`;
    done when: `pnpm --filter @tosic/uikit-astro test` passes, with `value={0}` rendered
  - [x] **T4.3 — Package exports and playground pages** — tier: junior; depends on: T4.1, T4.2;
    files: `packages/astro/package.json`, `apps/astro-playground/src/pages/`;
    copy: the `./badge` export and the Badge page; done when: `just check test` passes
- [x] **T5 — Structure components** (GENERAL-1, GENERAL-18) — depends on: T4; done when: contract
  tests, type tests, stories and the playground build pass for all of them
  - [x] **T5.1 — Button, Card, CardHeader, CardBody, CardFooter** — tier: standard;
    files: `packages/astro/src/components/{button,card}/`, their stories,
    `packages/core/src/structure/`;
    done when: tests cover link and button forms, icon-only naming, a loading button that ignores clicks and submits nothing, in a story,
    both Card modes and the linked Card
  - [x] **T5.2 — Breadcrumbs, Steps, ValidationSummary** — tier: standard;
    files: `packages/astro/src/components/{breadcrumbs,steps,validation-summary}/`, their stories;
    done when: tests cover component templates, duplicate ids and an empty issue list, and a story shows focus
    moving to the invalid control
  - [x] **T5.3 — Package exports and playground pages** — tier: junior; depends on: T5.1, T5.2;
    files: `packages/astro/package.json`, `apps/astro-playground/src/pages/`;
    copy: the `./badge` export and the Badge page; done when: `just check test` passes
- [x] **T6 — Form components** (GENERAL-1, GENERAL-18) — depends on: T5; done when: contract tests,
  stories and the playground build pass, and a story submits and resets a form holding every control
  - [x] **T6.1 — Field, Input, Textarea, Select** — tier: standard;
    files: `packages/astro/src/components/{field,textarea,select}/`, their stories,
    `apps/storybook-themes/{minimal,upwell}/select.css`;
    done when: tests cover the function child's wiring, issues, option groups and the placeholder,
    and both themes style the placeholder with and without `data-placeholder`
  - [x] **T6.2 — Checkbox, Switch, RadioGroup, CheckboxGroup** — tier: standard;
    files: `packages/astro/src/components/{checkbox,switch,radio-group,checkbox-group}/`, their stories;
    done when: tests cover initial values, descriptions, disabled options and absent `data-state`,
    and stories cover `indeterminate` and a required CheckboxGroup
  - [x] **T6.3 — Package exports, playground pages and form story** — tier: standard; depends on:
    T6.1, T6.2; files: `packages/astro/package.json`, `apps/astro-playground/src/pages/`,
    `apps/astro-storybook/stories/`; done when: `just check test` passes
- [x] **T7 — Package README and tidying** — tier: standard; depends on: T6;
  files: `packages/astro/README.md`, `README.md`, `AGENTS.md`, and what the gates below defer;
  the README explains installing, slots, templates, ids (server islands and partials included),
  theming native state, scripts and events, and the differences from Svelte;
  done when: every README example is a playground page that builds, and `just check test` passes
- [x] **Review** — `workflow:review` passes on the whole change

## Deviations

**T1.** Svelte had two functions named `validateIds` with different messages. The one for steps is
`validateStepIds` in core, and Svelte's `steps/validate.ts` still exports it as `validateIds`. The
core root also re-exports `./markup`. `just size-update` rewrote unrelated budgets, so only the new
keys were added by hand.

**T2.** A component's own attributes and the consumer's are merged into one spread by
`attributes(rest, own)`, because Astro writes a spread next to a written attribute as two attributes
and browsers keep the first. `enhance` runs once per selector per document and keeps that on
`document`, because Astro can inline a copy of the same script in a page and in a server island. The
empty root entry `src/index.ts` is gone. Playwright stays at 1.65.2.

**Review of the first branch.** Content counts as given by what a slot renders, not by whether the slot
was written, so an empty or forwarded empty slot is treated like an empty string.

**T3.** Stories are `.stories.ts` files, which cannot hold Astro markup: a story that `args` can
express uses `args`, and any other is an example `.astro` file whose source Docs shows. The framework
leaves stories out of the static build when their component comes from a package entry;
`.storybook/indexer.ts` works around it and a test checks that every story was rendered. The Svelte
Storybook lists the Astro one only when that is already running as it starts. The comment of a
component starts with its description, with `@component` below it, or Docs shows no description.
Storybook stays at 11.0.3.

**T4.** Each step adds the `exports` lines of its own components, because stories resolve components
through them. T4.3 therefore adds only the playground pages, and T5 and T6 do the same. The heading level type
shared by Banner and EmptyState moved to core as `HeadingLevel`. A Banner with an `id` names its title
`<id>-title`. Attributes a component owns are typed `?: never`, since TypeScript accepts a hyphenated
attribute that is only omitted. PageHeader takes its title as a slot only, as Svelte takes a snippet.
The pixel length and line count rules of Skeleton moved to core (`cssLength`, `skeletonLineWidths`)
instead of being written a third time; `lines={NaN}` now renders one line in Svelte too, as documented.
A consumer's `style` is merged with the custom properties a component sets by `styles()`.

**T5.** Component templates get the entry under the template's own name and its context as separate
props: `item`, `id`, `index`, `count`, `current` for Breadcrumbs, `step`, `index`, `count`, `number`,
`statusLabel` for Steps, `issue` for ValidationSummary. The fields of the entry itself are not spread,
because they would collide with the context. T6 follows the same shape. Astro's `StepsItem` adds
`href` and leaves out `selectable`. A script that switches a Button's `data-loading` sets the ARIA
attributes itself. Until its script has loaded, a submit button rendered as loading still submits.
The structural CSS of Card moved to core. Button is tested on a built playground page in chromium, so
the playground has `playwright` from the catalog as a dev dependency, and two pages of its own for it.

**T6.** Field has no `field` prop, which reads a SvelteKit remote form. Its `errors` is a component that
receives `issues`; the types require the two together. Field throws when nothing read the wiring, but
Astro drops markup or text beside the function without a trace, so that case is only documented. The
function's parameter needs its type, `FieldControlProps`, which `./field` exports. The wiring
(`fieldWiring`) and the checks of option values moved to core; the shared call raised the size budget of
Svelte's Field from 930 to 1030 bytes. The two scripts read attributes that Svelte does not render and
the contracts now list: `data-indeterminate` on the checkbox, removed once applied, and `data-required` on
the fieldset of CheckboxGroup.
The server does not mark the boxes themselves as required, because without the script every box would then
have to be checked. The playground has an extra page, `form.astro`, which a test submits with JavaScript
disabled.

**T7.** Notes for people who add a component moved from the README to `packages/astro/CONTRIBUTING.md`,
which does not ship. A playground test compares every `astro` example of the README with a page in
`src/pages/readme/`. Writing it showed that 12 components dropped content between their tags without an
error; all components that take none now throw. EmptyState and PageHeader check this before their
declarations, so that the hint comes before "title is required". The Docs pages of the
Astro Storybook show each story once, because a second copy repeated its ids. The three checks for
blank and repeated ids in core stay separate: a shared function made each entry exceed its size budget.
