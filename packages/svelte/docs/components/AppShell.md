# AppShell

<!-- Generated from this package's TypeScript declarations and Storybook stories. Do not edit by hand. -->

The exports documented here come from `@tosic/uikit-svelte/app-shell`.

## API

### defineAppShell

Creates the components of one app shell, typed by the ids in its definition: `Root`, `Region`,
`Area` and `Trigger`, and `use()` for the controller. The definition names the regions with the
edges each may be docked on, its areas and whether it opens and closes, the `main` region that fills
what the docked ones leave, and the modes. Root's `layouts` says where the regions are in each mode.

**Root** is a CSS grid. Write the shell's Regions in its `children`; each renders nothing where it is
written, and Root renders the regions inside its element in reading order: the top docks, the start
docks, the main region, the end docks and the bottom docks, then the drawers in the definition's
order, since a drawer shows in the top layer. The server's markup is already placed.
A region the current layout leaves out is not shown.

**Region.** A docked region renders the snippet of the edge it is on, `top`, `bottom`, `start` or
`end`, or else the one of the opposite edge, which runs the same way (`top` with `bottom`, `start`
with `end`); each receives `{ edge, orientation, presentation, mode, open }`. A `children` snippet
replaces them on every edge, and the main region takes only `children`. Every edge the definition
declares for a region needs a snippet. In the `custom` presentation, the `custom` snippet renders
inside the region's element and receives the content to render once, the open controls and `layout`.

**Area** renders where it is written inside its Region's content. Its `presentation` is `inline`,
`hidden` or `custom`, for every mode or by mode. The `custom` snippet receives the area's element as
`content` to render once, with `region`, `area`, `mode` and the open controls of its region: `open`,
`openRegion`, `closeRegion` and `toggle`.

**Trigger** renders a control of your own for an openable region: apply `{@attach attachment}` from
its snippet to a real button, which toggles the region on click. While the region is docked as
`collapsible` or `drawer` in the current layout, the button also carries `aria-controls` and
`aria-expanded`, and for a drawer `aria-haspopup="dialog"`; otherwise it has none of them. `modes`
limits the modes the trigger renders in.

**Drawers.** A dock with `presentation: 'drawer'` shows its region in a modal `<dialog>` pinned to
the dock's edge and spanning the other axis, with the dock's `size` across it; it takes no room in
the grid. Only an openable region can be a drawer: Root ignores a drawer dock of any other. The
dialog follows the region's open state, so the Trigger and the controller open it. It closes on
Escape and on a click outside it, returns focus to where it was, and tells `onopenchange` the
`source`: `escape`, `outside`, or `native` for a `<form method="dialog">`. Give the Region a
`label`, which names the dialog. The drawer also closes, with the source `navigation`,
when a link inside it is followed (a plain click that no handler prevented, on a link that opens
in the same window and downloads nothing), on `popstate`, and on the Navigation API's `navigate`
event where the browser has one; set `closeOnNavigate={false}` on the Region to keep it open. A
client-side router that handles link clicks itself closes it through `navigate`; in a browser
without the Navigation API, close it from the router's navigation hook with the controller.
`visible: false` closes the dialog and keeps the open state. The region's open state is the same
in every mode, so a region that is inline in one mode and a drawer in another opens as a drawer
when it is open as the mode changes; start it closed (`defaultOpen: false`) for that.

**Moving regions.** The controller's `move(region, edge, index?)` docks a region on another edge,
or at another place in the list, and `setPresentation(region, presentation)` changes how a docked
region is shown. Both change the current mode's layout and write it to `layouts`, so bind it to
keep the change; a move the definition does not allow does nothing. A region whose component stays
(its snippet serves both edges, or `children` serves all) is only re-placed: it stays mounted, and
Root keeps the focus and the scroll offsets inside the shell when the regions change places in the
markup. When the component changes (another edge's snippet, or into or out of a drawer, `custom` or
the layout), the change runs inside `document.startViewTransition()` where the browser has it, so
shared elements can morph; give them a `view-transition-name` in your styles, since the shell sets
none. Root's `transition` turns that off with `false`, or takes a function that receives the update
and runs it, for instance inside a transition of your own; commands apply in the order they are
called, even while such an update waits. After any layout change, the regions' markup follows the
reading order above, and a focused element that stays mounted keeps the focus; one that a swap of
components removes takes it along, so the focus falls to the body, and the app moves it if needed.
An open drawer stays open and modal as the regions move, since Root never moves its element in
the markup. An open popover inside a region that changes places closes, since the browser closes
a popover that leaves the document.

**Markup.** Themes style these attributes; a `class` and other attributes of yours go to the element.

- Root: `data-ui-app-shell` and `data-mode`.
- Region: `data-ui-app-shell-region`, `data-region`, `data-edge` (`top`, `bottom`, `start` or `end`),
  `data-orientation` (`horizontal` or `vertical`), `data-presentation`, `data-main` on the main
  region (which has no edge or orientation), `data-open` while an openable region is open,
  `data-overlay` while it lies over the main region and `data-scroll` when it owns its scrolling.
- Area: `data-ui-app-shell-area`, `data-region`, `data-area`, `data-presentation` and `data-scroll`.
- Trigger: `data-ui-app-shell-trigger`.
- Drawer: the `<dialog>` carries `data-ui-app-shell-drawer`, `data-region`, `data-edge` and
  `data-orientation`, and holds `data-ui-app-shell-drawer-body`, the scrolling part, around the
  region's element, whose `data-presentation` is `drawer`.

**Errors.** Everything throws an `AppShellError`, whose `message` starts with `AppShell:` and whose
`code` says why.

- From `defineAppShell`: `unknown-main`, `invalid-modes` (empty or repeated), `undeclared-mode` (in
  `responsive`), `no-edges` (a region other than `main`), `duplicate-area`, `undeclared-area` (in
  `requiredAreas`) and `invalid-default-open` (`defaultOpen` without `openable`).
- While rendering: `missing-mode` (modes without `responsive` or a Root `mode`), `outside-root` (a
  Region, Trigger or `use()`), `outside-region` (an Area), `unknown-region`, `duplicate-region`,
  `undeclared-area`, `missing-edge` (no snippet for a declared edge) and `missing-label` (a drawer
  whose Region has no `label`).
- Once Root mounts: `missing-region` (a `required` region) and `missing-area` (a `requiredAreas`
  entry of a region the current layout places).
- When a Trigger or the controller opens or closes a region that is not openable: `not-openable`.

**Keeping the person's layout.** Persistence is the app's. With SvelteKit, write `layouts` to a
cookie when it changes and read it in `+layout.server.ts`, so the server renders the stored layout.
Keep the default layouts, one per mode, with a version that you change whenever they do, so that a
stored layout does not hide a region you added later:

```ts
// src/lib/layouts.ts
export const layoutsVersion = 1;
export const defaultLayouts = { default: [{ region: 'sidebar', edge: 'start' }] };
```

In `+layout.server.ts`, use the stored layout of a mode only when the version is yours and it is a
list:

```ts
import { defaultLayouts, layoutsVersion } from '$lib/layouts';

export const load = ({ cookies }) => {
	let stored;

	try {
		stored = JSON.parse(cookies.get('layouts') ?? 'null');
	} catch {
		stored = null;
	}

	const saved = stored?.version === layoutsVersion ? stored.layouts : undefined;
	const layouts = Object.fromEntries(
		Object.entries(defaultLayouts).map(([mode, fallback]) => [
			mode,
			Array.isArray(saved?.[mode]) ? saved[mode] : fallback
		])
	);

	return { layouts };
};
```

In `+layout.svelte`, start from the loaded layouts and pass them to Root with `bind:layouts`:

```ts
import { untrack } from 'svelte';
import { layoutsVersion } from '$lib/layouts';

let { data, children } = $props();
let layouts = $state(untrack(() => data.layouts));

$effect(() => {
	const value = encodeURIComponent(JSON.stringify({ version: layoutsVersion, layouts }));

	document.cookie = `layouts=${value}; path=/; max-age=31536000; samesite=lax`;
});
```

Root ignores docks the definition does not allow, so a stored layout that names a removed region is
harmless.

```ts
function defineAppShell<const Definition extends AppShellDefinition>(
	definition: Definition
): AppShell<Definition>;
```

**Example**

```ts
const Shell = defineAppShell({
	main: 'content',
	regions: {
		content: {},
		header: { edges: ['top'] },
		sidebar: { edges: ['start', 'top'], openable: true, defaultOpen: true }
	}
});
```

**Example**

A navigation drawer on narrow screens, for a definition with the modes `wide` and `narrow` and an
openable `nav` region:

```svelte
<Shell.Root
	layouts={{
		wide: [{ region: 'nav', edge: 'start', size: '16rem' }],
		narrow: [{ region: 'nav', edge: 'start', size: '18rem', presentation: 'drawer' }]
	}}
>
	<Shell.Region id="nav" as="nav" label="Navigation">
		{#snippet start()}<a href="/inbox">Inbox</a>{/snippet}
	</Shell.Region>
	<Shell.Trigger for="nav" modes={['narrow']}>
		{#snippet children({ attachment })}<button {@attach attachment}>Menu</button>{/snippet}
	</Shell.Trigger>
</Shell.Root>
```

**Example**

"Move to …" commands for the `sidebar` of the first example. `use()` reads the shell from the
context, so put the commands in a component of their own and render it inside Root:

```svelte
<script lang="ts">
	import { Shell } from '$lib/shell';

	const shell = Shell.use();
</script>

<button type="button" onclick={() => shell.move('sidebar', 'top', 0)}>Move to the top</button>
<button type="button" onclick={() => shell.setPresentation('sidebar', 'collapsible')}>
	Make it collapsible
</button>
```

### AppShellDefinition

The schema of an AppShell: its regions and modes. Where the regions are is the layout's business.

| Member        | Type                                                                                                                                                                                                      | Default       | Description                                                |
| ------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------- | ---------------------------------------------------------- |
| `main`        | `string`                                                                                                                                                                                                  |               | Id of the region that fills what the docked regions leave. |
| `regions`     | `Record<string, AppShellRegionDefinition>`                                                                                                                                                                |               | The regions by id, the main one included.                  |
| `modes?`      | `readonly string[]`                                                                                                                                                                                       | `['default']` | Ids of the modes, each with a layout of its own.           |
| `responsive?` | `{ /** Mode rendered on the server and during hydration. */ initial: string; /** Media query by mode id. The first one that matches, in key order, picks the mode. */ queries: Record<string, string>; }` |               | Picks the mode by media queries.                           |

### AppShellRegionDefinition

What an AppShell definition says about one region.

| Member           | Type                      | Default | Description                                                                          |
| ---------------- | ------------------------- | ------- | ------------------------------------------------------------------------------------ |
| `edges?`         | `readonly AppShellEdge[]` |         | Edges the region may be docked on. Every region but the main one needs at least one. |
| `areas?`         | `readonly string[]`       |         | Ids of the areas inside the region. Each one at most once.                           |
| `required?`      | `boolean`                 | `false` | Whether the shell must render this region.                                           |
| `requiredAreas?` | `readonly string[]`       |         | Ids of the areas the region must render.                                             |
| `openable?`      | `boolean`                 | `false` | Whether the region has an open state that triggers and the controller change.        |
| `defaultOpen?`   | `boolean`                 | `false` | Whether the region starts open.                                                      |

### AppShellEdge

A side of the shell a region can be docked on. `start` and `end` follow the writing direction.

```ts
type AppShellEdge = 'top' | 'bottom' | 'start' | 'end';
```

### AppShell<Definition extends AppShellDefinition>

What `defineAppShell` returns: the components and controller of one definition.

| Member       | Type                                                      | Default | Description                                                                                         |
| ------------ | --------------------------------------------------------- | ------- | --------------------------------------------------------------------------------------------------- |
| `Root`       | `Component<AppShellRootProps<Definition>, {}, 'layouts'>` |         | The shell's element. Renders the Regions in its `children` where the current layout puts them.      |
| `Region`     | `Component<AppShellRegionProps<Definition>>`              |         | One region. Renders nothing where it is written; Root renders it in its place.                      |
| `Area`       | `Component<AppShellAreaProps<Definition>>`                |         | One area of a region, rendered where it is written inside its Region.                               |
| `Trigger`    | `Component<AppShellTriggerProps<Definition>>`             |         | Opens and closes an openable region through the control its snippet renders.                        |
| `use`        | `() => AppShellController<Definition>`                    |         | The controller of the nearest Root of this shell. Call it while a component below Root initialises. |
| `definition` | `Readonly<Definition>`                                    |         | The definition, frozen.                                                                             |

### AppShellRootProps<Definition extends AppShellDefinition>

Props of Root. Every other attribute and `class` go to the root element.

```ts
type AppShellRootProps<Definition extends AppShellDefinition> = Omit<
	HTMLAttributes<HTMLDivElement>,
	'children'
> & {
	children: Snippet;
	layouts: AppShellLayouts<Definition>;
	onopenchange?: (change: AppShellOpenChange<Definition>) => void;
	transition?: AppShellTransition;
} & (Definition extends {
		responsive: object;
	}
		? {
				mode?: AppShellModeId<Definition>;
			}
		: Definition extends {
					modes: readonly string[];
			  }
			? {
					mode: AppShellModeId<Definition>;
				}
			: {
					mode?: AppShellModeId<Definition>;
				});
```

### AppShellLayouts<Definition extends AppShellDefinition>

One layout per mode of a definition, by mode id. Plain JSON, safe to store.

### AppShellModeId<Definition extends AppShellDefinition>

The mode ids of a definition: `'default'` when it declares none.

```ts
type AppShellModeId<Definition extends AppShellDefinition> = Definition extends {
	modes: readonly (infer Mode extends string)[];
}
	? Mode
	: 'default';
```

### AppShellLayout<Region extends string = string>

Where the regions are in one mode. Order matters: an earlier dock owns the corners it shares with a
later one, and on one edge it is the outer one. The main region fills the rest. Plain JSON, safe to
store.

Also takes every member of `readonly AppShellDock<Region>[]`.

### AppShellDock<Region extends string = string>

One docked region of a layout. It takes the whole length of its edge that is still free.

| Member          | Type                   | Default    | Description                                                                                                                                        |
| --------------- | ---------------------- | ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `region`        | `Region`               |            | Id of the docked region.                                                                                                                           |
| `edge`          | `AppShellEdge`         |            | Edge the region is docked on.                                                                                                                      |
| `size?`         | `string`               |            | A CSS length such as `'16rem'`: the width on `start` and `end`, the height on `top` and `bottom`. Without one the region takes its content's size. |
| `presentation?` | `AppShellPresentation` | `'inline'` | How the region is shown.                                                                                                                           |

### AppShellPresentation

How a docked region is shown: `inline` beside the main region, `collapsible` inline and hidden
while closed, `stack` laid over the main region along its edge, `hidden`, `drawer` in a dialog on
its edge, or `custom` by the Region's `custom` snippet.

```ts
type AppShellPresentation = 'inline' | 'collapsible' | 'stack' | 'hidden' | 'drawer' | 'custom';
```

### AppShellDockedRegionId<Definition extends AppShellDefinition>

The region ids of a definition that can be docked: every one but the main region.

```ts
type AppShellDockedRegionId<Definition extends AppShellDefinition> = Exclude<
	AppShellRegionId<Definition>,
	Definition['main']
>;
```

### AppShellRegionId<Definition extends AppShellDefinition>

The region ids of a definition.

```ts
type AppShellRegionId<Definition extends AppShellDefinition> = keyof Definition['regions'] & string;
```

### AppShellOpenChange<Definition extends AppShellDefinition>

Payload of Root's `onopenchange`.

| Member   | Type                                   | Default | Description                       |
| -------- | -------------------------------------- | ------- | --------------------------------- |
| `region` | `AppShellOpenableRegionId<Definition>` |         | The region that opened or closed. |
| `open`   | `boolean`                              |         | Its new state.                    |
| `source` | `AppShellOpenChangeSource`             |         | What changed it.                  |

### AppShellOpenableRegionId<Definition extends AppShellDefinition>

The ids of the openable regions of a definition.

```ts
type AppShellOpenableRegionId<Definition extends AppShellDefinition> = {
	[Region in AppShellRegionId<Definition>]: Definition['regions'][Region] extends {
		openable: true;
	}
		? Region
		: never;
}[AppShellRegionId<Definition>];
```

### AppShellOpenChangeSource

What opened or closed a region: a Trigger, the controller or a Region's or Area's `custom` controls,
or for a drawer Escape, a click outside it, a close the browser started (such as a
`<form method="dialog">`) or a navigation.

```ts
type AppShellOpenChangeSource =
	'trigger' | 'controller' | 'escape' | 'outside' | 'native' | 'navigation';
```

### AppShellTransition

How Root runs a move that changes the component a region renders: `true` inside
`document.startViewTransition()` where the browser has it, `false` directly, or a function that
receives the update, which writes the layout and flushes the DOM, and runs it itself.

```ts
type AppShellTransition = boolean | ((update: () => void) => void);
```

### AppShellRegionProps<Definition extends AppShellDefinition>

Props of Region: those of the main region, or of one docked region, picked by `id`.

```ts
type AppShellRegionProps<Definition extends AppShellDefinition> =
	| AppShellMainRegionProps<Definition>
	| {
			[Region in AppShellDockedRegionId<Definition>]: AppShellDockedRegionProps<Definition, Region>;
	  }[AppShellDockedRegionId<Definition>];
```

### AppShellMainRegionProps<Definition extends AppShellDefinition>

Props of the main region's Region.

| Member             | Type                                                       | Default | Description                                       |
| ------------------ | ---------------------------------------------------------- | ------- | ------------------------------------------------- |
| `as?`              | `AppShellRegionElement`                                    | `'div'` | The element the region renders.                   |
| `scroll?`          | `boolean`                                                  | `false` | Makes the region the scroll owner of its content. |
| `visible?`         | `boolean`                                                  | `true`  | Hides the region without changing its open state. |
| `id`               | `Definition['main']`                                       |         | The main region's id.                             |
| `children`         | `Snippet<[AppShellMainState<AppShellModeId<Definition>>]>` |         | The region's content.                             |
| `top?`             | `never`                                                    |         | The main region is on no edge.                    |
| `bottom?`          | `never`                                                    |         | The main region is on no edge.                    |
| `start?`           | `never`                                                    |         | The main region is on no edge.                    |
| `end?`             | `never`                                                    |         | The main region is on no edge.                    |
| `custom?`          | `never`                                                    |         | The main region is always inline.                 |
| `customLayout?`    | `never`                                                    |         | The main region is always inline.                 |
| `label?`           | `never`                                                    |         | The main region is never a drawer.                |
| `closeOnNavigate?` | `never`                                                    |         | The main region is never a drawer.                |

Also takes every member of `AppShellRegionBaseProps`.

### AppShellMainState<Mode extends string = string>

What the main region's `children` receives.

| Member | Type   | Default | Description       |
| ------ | ------ | ------- | ----------------- |
| `mode` | `Mode` |         | The current mode. |

### AppShellRegionBaseProps

Props every Region takes; the consumer's other attributes go to the region's element.

| Member     | Type                    | Default | Description                                       |
| ---------- | ----------------------- | ------- | ------------------------------------------------- |
| `as?`      | `AppShellRegionElement` | `'div'` | The element the region renders.                   |
| `scroll?`  | `boolean`               | `false` | Makes the region the scroll owner of its content. |
| `visible?` | `boolean`               | `true`  | Hides the region without changing its open state. |

Also takes every `HTMLAttributes<HTMLElement>` member except `children`, `id`, `hidden`.

### AppShellRegionElement

Elements a Region can render.

```ts
type AppShellRegionElement = 'aside' | 'nav' | 'main' | 'header' | 'footer' | 'section' | 'div';
```

### AppShellDockedRegionProps<Definition extends AppShellDefinition, Region extends AppShellDockedRegionId<Definition>>

Props of the Region of a docked region.

| Member             | Type                                                                         | Default    | Description                                                                                                               |
| ------------------ | ---------------------------------------------------------------------------- | ---------- | ------------------------------------------------------------------------------------------------------------------------- |
| `as?`              | `AppShellRegionElement`                                                      | `'div'`    | The element the region renders.                                                                                           |
| `scroll?`          | `boolean`                                                                    | `false`    | Makes the region the scroll owner of its content.                                                                         |
| `visible?`         | `boolean`                                                                    | `true`     | Hides the region without changing its open state.                                                                         |
| `id`               | `Region`                                                                     |            | The region's id.                                                                                                          |
| `top?`             | `Snippet<[AppShellRegionState<AppShellModeId<Definition>>]>`                 |            | Content on the `top` edge, and on `bottom` when that has none.                                                            |
| `bottom?`          | `Snippet<[AppShellRegionState<AppShellModeId<Definition>>]>`                 |            | Content on the `bottom` edge, and on `top` when that has none.                                                            |
| `start?`           | `Snippet<[AppShellRegionState<AppShellModeId<Definition>>]>`                 |            | Content on the `start` edge, and on `end` when that has none.                                                             |
| `end?`             | `Snippet<[AppShellRegionState<AppShellModeId<Definition>>]>`                 |            | Content on the `end` edge, and on `start` when that has none.                                                             |
| `children?`        | `Snippet<[AppShellRegionState<AppShellModeId<Definition>>]>`                 |            | Content on every edge, in place of the edge snippets.                                                                     |
| `custom?`          | `Snippet<[AppShellRegionCustomContext<AppShellModeId<Definition>, Region>]>` |            | Renders the region in the `custom` presentation, inside the region's element.                                             |
| `customLayout?`    | `AppShellCustomLayout`                                                       | `'inline'` | Whether the `custom` presentation takes room beside the main region or lies over it like `stack`.                         |
| `label?`           | `string`                                                                     |            | Names the region's dialog in the `drawer` presentation, which needs it.                                                   |
| `closeOnNavigate?` | `boolean`                                                                    | `true`     | Closes the region's drawer when a link inside it is followed, on `popstate` and on the Navigation API's `navigate` event. |

Also takes every member of `AppShellRegionBaseProps`.

### AppShellRegionState<Mode extends string = string>

What a docked region's `children` and edge snippets receive.

| Member         | Type                   | Default | Description                                                                                          |
| -------------- | ---------------------- | ------- | ---------------------------------------------------------------------------------------------------- |
| `edge`         | `AppShellEdge`         |         | The edge the region is docked on.                                                                    |
| `orientation`  | `AppShellOrientation`  |         | The direction its content runs: `horizontal` on `top` and `bottom`, `vertical` on `start` and `end`. |
| `presentation` | `AppShellPresentation` |         | How the region is shown.                                                                             |
| `mode`         | `Mode`                 |         | The current mode.                                                                                    |
| `open`         | `boolean`              |         | Whether the region is open. Always true for a region that is not openable.                           |

### AppShellOrientation

The direction a region's content runs on its edge: `horizontal` on `top` and `bottom`.

```ts
type AppShellOrientation = 'horizontal' | 'vertical';
```

### AppShellRegionCustomContext<Mode extends string = string, Region extends string = string>

What a Region's `custom` snippet receives.

| Member        | Type                   | Default | Description                                                                                 |
| ------------- | ---------------------- | ------- | ------------------------------------------------------------------------------------------- |
| `open`        | `boolean`              |         | Whether the region is open. Always true for a region that is not openable.                  |
| `openRegion`  | `() => void`           |         | Opens the region. Does nothing for a region that is not openable.                           |
| `closeRegion` | `() => void`           |         | Closes the region. Does nothing for a region that is not openable.                          |
| `toggle`      | `() => void`           |         | Opens the region when it is closed and closes it when it is open.                           |
| `content`     | `Snippet`              |         | The region's content, as its edge snippet or `children` renders it. Render it once.         |
| `region`      | `Region`               |         | The region.                                                                                 |
| `mode`        | `Mode`                 |         | The current mode.                                                                           |
| `layout`      | `AppShellCustomLayout` |         | `inline` when the region takes room beside the main region, `overlay` when it lies over it. |

### AppShellOpenControls

Opens and closes the region it belongs to.

| Member        | Type         | Default | Description                                                                |
| ------------- | ------------ | ------- | -------------------------------------------------------------------------- |
| `open`        | `boolean`    |         | Whether the region is open. Always true for a region that is not openable. |
| `openRegion`  | `() => void` |         | Opens the region. Does nothing for a region that is not openable.          |
| `closeRegion` | `() => void` |         | Closes the region. Does nothing for a region that is not openable.         |
| `toggle`      | `() => void` |         | Opens the region when it is closed and closes it when it is open.          |

### AppShellCustomLayout

Where a region in the `custom` presentation goes: beside the main region, or laid over it like `stack`.

```ts
type AppShellCustomLayout = 'inline' | 'overlay';
```

### AppShellAreaProps<Definition extends AppShellDefinition>

Props of Area: those of one area of one region, picked by `region` and `id`.

```ts
type AppShellAreaProps<Definition extends AppShellDefinition> = {
	[Region in AppShellRegionId<Definition>]: {
		[Area in AppShellAreaId<Definition, Region>]: AppShellAreaPropsFor<Definition, Region, Area>;
	}[AppShellAreaId<Definition, Region>];
}[AppShellRegionId<Definition>];
```

### AppShellAreaId<Definition extends AppShellDefinition, Region extends AppShellRegionId<Definition>>

The area ids of one region of a definition.

```ts
type AppShellAreaId<
	Definition extends AppShellDefinition,
	Region extends AppShellRegionId<Definition>
> = Definition['regions'][Region] extends {
	areas: readonly (infer Area extends string)[];
}
	? Area
	: never;
```

### AppShellAreaPropsFor<Definition extends AppShellDefinition, Region extends AppShellRegionId<Definition>, Area extends AppShellAreaId<Definition, Region>>

Props of the Area of one area.

| Member          | Type                                                                                              | Default    | Description                                                                   |
| --------------- | ------------------------------------------------------------------------------------------------- | ---------- | ----------------------------------------------------------------------------- |
| `region`        | `Region`                                                                                          |            | The region the area is in; the Area must be inside that Region.               |
| `id`            | `Area`                                                                                            |            | The area's id.                                                                |
| `children`      | `Snippet`                                                                                         |            | The area's content.                                                           |
| `as?`           | `AppShellAreaElement`                                                                             | `'div'`    | The element the area renders.                                                 |
| `scroll?`       | `boolean`                                                                                         | `false`    | Makes the area the scroll owner of its content.                               |
| `presentation?` | `AppShellAreaPresentation \| { [Mode in AppShellModeId<Definition>]?: AppShellAreaPresentation }` | `'inline'` | How the area is shown, in every mode or by mode; a mode left out is `inline`. |
| `custom?`       | `Snippet<[AppShellAreaCustomContext<AppShellModeId<Definition>, Region, Area>]>`                  |            | Renders the area in the `custom` presentation.                                |

Also takes every `HTMLAttributes<HTMLElement>` member except `children`, `id`, `hidden`.

### AppShellAreaCustomContext<Mode extends string = string, Region extends string = string, Area extends string = string>

What an Area's `custom` snippet receives.

| Member        | Type         | Default | Description                                                                |
| ------------- | ------------ | ------- | -------------------------------------------------------------------------- |
| `open`        | `boolean`    |         | Whether the region is open. Always true for a region that is not openable. |
| `openRegion`  | `() => void` |         | Opens the region. Does nothing for a region that is not openable.          |
| `closeRegion` | `() => void` |         | Closes the region. Does nothing for a region that is not openable.         |
| `toggle`      | `() => void` |         | Opens the region when it is closed and closes it when it is open.          |
| `content`     | `Snippet`    |         | The area's element with its content. Render it once.                       |
| `region`      | `Region`     |         | The region the area is in.                                                 |
| `area`        | `Area`       |         | The area.                                                                  |
| `mode`        | `Mode`       |         | The current mode.                                                          |

### AppShellAreaElement

Elements an Area can render.

```ts
type AppShellAreaElement = 'div' | 'section' | 'header' | 'footer' | 'nav';
```

### AppShellAreaPresentation

How an area is shown: `inline`, `hidden`, or by its `custom` snippet.

```ts
type AppShellAreaPresentation = 'inline' | 'hidden' | 'custom';
```

### AppShellTriggerProps<Definition extends AppShellDefinition>

Props of Trigger.

| Member     | Type                                    | Default | Description                                                         |
| ---------- | --------------------------------------- | ------- | ------------------------------------------------------------------- |
| `for`      | `AppShellOpenableRegionId<Definition>`  |         | The openable region the trigger opens and closes.                   |
| `children` | `Snippet<[AppShellTriggerContext]>`     |         | Renders the control; apply `{@attach attachment}` to a real button. |
| `modes?`   | `readonly AppShellModeId<Definition>[]` |         | The modes the trigger renders in. Every mode when omitted.          |

### AppShellTriggerContext

What Trigger's snippet receives.

| Member        | Type                      | Default | Description                                                                                                                                                                                                                                                                            |
| ------------- | ------------------------- | ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `open`        | `boolean`                 |         | Whether the region is open. Always true for a region that is not openable.                                                                                                                                                                                                             |
| `openRegion`  | `() => void`              |         | Opens the region. Does nothing for a region that is not openable.                                                                                                                                                                                                                      |
| `closeRegion` | `() => void`              |         | Closes the region. Does nothing for a region that is not openable.                                                                                                                                                                                                                     |
| `toggle`      | `() => void`              |         | Opens the region when it is closed and closes it when it is open.                                                                                                                                                                                                                      |
| `attachment`  | `Attachment<HTMLElement>` |         | Attach to the one real button that opens and closes the region with `{@attach attachment}`. It toggles the region on click, and sets `aria-controls` and `aria-expanded` while the region is docked as `collapsible` or `drawer`, and `aria-haspopup="dialog"` while it is a `drawer`. |

### AppShellController<Definition extends AppShellDefinition>

What `use()` returns: the shell's mode, the open state of its regions and the commands that move them.

| Member            | Type                                                                                                                                        | Default | Description                                                                                                                                                                                                                                                                                                                  |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------- | ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `mode`            | `AppShellModeId<Definition>`                                                                                                                |         | The current mode.                                                                                                                                                                                                                                                                                                            |
| `isOpen`          | `(region: AppShellOpenableRegionId<Definition>) => boolean`                                                                                 |         | Whether an openable region is open.                                                                                                                                                                                                                                                                                          |
| `open`            | `(region: AppShellOpenableRegionId<Definition>) => void`                                                                                    |         | Opens an openable region.                                                                                                                                                                                                                                                                                                    |
| `close`           | `(region: AppShellOpenableRegionId<Definition>) => void`                                                                                    |         | Closes an openable region.                                                                                                                                                                                                                                                                                                   |
| `toggle`          | `(region: AppShellOpenableRegionId<Definition>) => void`                                                                                    |         | Opens an openable region when it is closed and closes it when it is open.                                                                                                                                                                                                                                                    |
| `move`            | `<Region extends AppShellDockedRegionId<Definition>>(region: Region, edge: AppShellRegionEdge<Definition, Region>, index?: number) => void` |         | Docks `region` on `edge` in the current mode's layout and writes it to Root's `layouts`. `index` is its place in the layout's list, counted without it; without one a docked region keeps its place and another goes last. The size stays only when the orientation does. A move the definition does not allow does nothing. |
| `setPresentation` | `(region: AppShellDockedRegionId<Definition>, presentation: AppShellPresentation) => void`                                                  |         | Shows a region the current mode's layout docks in `presentation` and writes the layout to Root's `layouts`. Does nothing for a region that is not docked, or for `drawer` on one that is not openable.                                                                                                                       |

### AppShellRegionEdge<Definition extends AppShellDefinition, Region extends AppShellRegionId<Definition>>

The edges a region of a definition may be docked on.

```ts
type AppShellRegionEdge<
	Definition extends AppShellDefinition,
	Region extends AppShellRegionId<Definition>
> = Definition['regions'][Region] extends {
	edges: readonly (infer Edge extends AppShellEdge)[];
}
	? Edge
	: never;
```

## Examples

### Static app

```svelte
<script module lang="ts">
	import { defineAppShell, type AppShellLayouts } from '@tosic/uikit-svelte/app-shell';

	const Shell = defineAppShell({
		main: 'content',
		regions: {
			content: {},
			header: { edges: ['top'] },
			sidebar: { edges: ['start'] }
		}
	});
</script>

<script lang="ts">
	let layouts = $state<AppShellLayouts<typeof Shell.definition>>({
		default: [
			{ region: 'header', edge: 'top' },
			{ region: 'sidebar', edge: 'start', size: '12rem' }
		]
	});
</script>

<Shell.Root bind:layouts style="block-size: 20rem">
	<Shell.Region id="header" as="header">
		{#snippet top()}<strong>Ledger</strong>{/snippet}
	</Shell.Region>
	<Shell.Region id="sidebar" as="nav" aria-label="Sections">
		{#snippet start()}<a href="#overview">Overview</a><a href="#accounts">Accounts</a>{/snippet}
	</Shell.Region>
	<Shell.Region id="content" as="main" scroll>
		<p>Main content fills what the header and the sidebar leave.</p>
	</Shell.Region>
</Shell.Root>
```

### Responsive modes

`responsive` picks the mode by media queries after mount; the server renders `initial`. Narrow the
window below 40rem to move the menu from the side to the top.

```svelte
<script lang="ts">
	import { defineAppShell } from '@tosic/uikit-svelte/app-shell';

	const Responsive = defineAppShell({
		main: 'content',
		regions: { content: {}, menu: { edges: ['top', 'start'] } },
		modes: ['narrow', 'wide'],
		responsive: { initial: 'wide', queries: { narrow: '(max-width: 40rem)' } }
	});
</script>

<Responsive.Root
	style="block-size: 20rem"
	layouts={{
		narrow: [{ region: 'menu', edge: 'top' }],
		wide: [{ region: 'menu', edge: 'start', size: '12rem' }]
	}}
>
	<Responsive.Region id="menu" as="nav" aria-label="Menu">
		{#snippet children({ mode })}<strong>Menu</strong><span>{mode} mode</span>{/snippet}
	</Responsive.Region>
	<Responsive.Region id="content" as="main">
		{#snippet children({ mode })}<p>The shell is in {mode} mode.</p>{/snippet}
	</Responsive.Region>
</Responsive.Root>
```

### Collapsible sidebar

```svelte
<script lang="ts">
	import { defineAppShell } from '@tosic/uikit-svelte/app-shell';

	const Collapsible = defineAppShell({
		main: 'content',
		regions: {
			content: {},
			header: { edges: ['top'] },
			sidebar: { edges: ['start'], openable: true, defaultOpen: true }
		}
	});
</script>

<Collapsible.Root
	style="block-size: 20rem"
	layouts={{
		default: [
			{ region: 'header', edge: 'top' },
			{ region: 'sidebar', edge: 'start', size: '12rem', presentation: 'collapsible' }
		]
	}}
>
	<Collapsible.Region id="header" as="header">
		{#snippet top()}
			<Collapsible.Trigger for="sidebar">
				{#snippet children({ attachment })}
					<button type="button" {@attach attachment}>Sidebar</button>
				{/snippet}
			</Collapsible.Trigger>
			<strong>Ledger</strong>
		{/snippet}
	</Collapsible.Region>
	<Collapsible.Region id="sidebar" as="aside" aria-label="Sidebar">
		{#snippet start()}<p>Filters</p>{/snippet}
	</Collapsible.Region>
	<Collapsible.Region id="content" as="main">
		<p>The main region takes the room the closed sidebar leaves.</p>
	</Collapsible.Region>
</Collapsible.Root>
```

### Stacked region

A `stack` dock lies over the main region on its edge instead of taking room beside it.

```svelte
<script module lang="ts">
	import { defineAppShell } from '@tosic/uikit-svelte/app-shell';

	const Stacked = defineAppShell({
		main: 'content',
		regions: { content: {}, details: { edges: ['end'] } }
	});
</script>

<script lang="ts">
	let detailsShown = $state(true);
</script>

<Stacked.Root
	style="block-size: 20rem"
	layouts={{
		default: [{ region: 'details', edge: 'end', size: '14rem', presentation: 'stack' }]
	}}
>
	<Stacked.Region id="details" as="aside" aria-label="Details" visible={detailsShown}>
		{#snippet end()}<strong>Details</strong>
			<p>Laid over the main region.</p>{/snippet}
	</Stacked.Region>
	<Stacked.Region id="content" as="main">
		<button type="button" onclick={() => (detailsShown = !detailsShown)}>
			{detailsShown ? 'Hide' : 'Show'} details
		</button>
		<p>Main content keeps its full width.</p>
	</Stacked.Region>
</Stacked.Root>
```

### Areas

Areas split a region's content, and each takes `inline`, `hidden` or `custom` per mode. In the
compact mode the links fold into a disclosure and the account is hidden.

```svelte
<script module lang="ts">
	import { defineAppShell } from '@tosic/uikit-svelte/app-shell';

	const Areas = defineAppShell({
		main: 'content',
		regions: {
			content: {},
			sidebar: { edges: ['start'], areas: ['brand', 'links', 'account'] }
		},
		modes: ['full', 'compact']
	});
	const sections = ['Overview', 'Accounts', 'Reports'];
</script>

<script lang="ts">
	let areaMode = $state<'full' | 'compact'>('full');
</script>

<button type="button" onclick={() => (areaMode = areaMode === 'full' ? 'compact' : 'full')}>
	Switch to {areaMode === 'full' ? 'compact' : 'full'}
</button>
<Areas.Root
	style="block-size: 20rem"
	mode={areaMode}
	layouts={{
		full: [{ region: 'sidebar', edge: 'start', size: '14rem' }],
		compact: [{ region: 'sidebar', edge: 'start', size: '10rem' }]
	}}
>
	<Areas.Region id="sidebar" as="aside" aria-label="Sidebar">
		{#snippet start()}
			<Areas.Area region="sidebar" id="brand"><strong>Ledger</strong></Areas.Area>
			<Areas.Area region="sidebar" id="links" presentation={{ compact: 'custom' }}>
				{#each sections as section (section)}
					<div><a href="#{section.toLowerCase()}">{section}</a></div>
				{/each}
				{#snippet custom({ content })}
					<details>
						<summary>Links</summary>
						{@render content()}
					</details>
				{/snippet}
			</Areas.Area>
			<Areas.Area region="sidebar" id="account" presentation={{ compact: 'hidden' }}>
				Signed in as Ada
			</Areas.Area>
		{/snippet}
	</Areas.Region>
	<Areas.Region id="content" as="main">
		<p>The shell is in {areaMode} mode.</p>
	</Areas.Region>
</Areas.Root>
```

### Top bar to side rail

Where a region sits is layout state, one layout per mode: the same region is a top bar in one and a
side rail in the other, rendering the snippet of the edge it is on.
`defineAppShell` shows how to keep the person's layout in a cookie.

```svelte
<script module lang="ts">
	import { defineAppShell, type AppShellLayouts } from '@tosic/uikit-svelte/app-shell';

	const Movable = defineAppShell({
		main: 'content',
		regions: { content: {}, bar: { edges: ['top', 'start'] } },
		modes: ['narrow', 'wide']
	});
	const sections = ['Overview', 'Accounts', 'Reports'];
</script>

<script lang="ts">
	let barMode = $state<'narrow' | 'wide'>('narrow');
	let barLayouts = $state<AppShellLayouts<typeof Movable.definition>>({
		narrow: [{ region: 'bar', edge: 'top' }],
		wide: [{ region: 'bar', edge: 'start', size: '12rem' }]
	});
</script>

<button type="button" onclick={() => (barMode = barMode === 'narrow' ? 'wide' : 'narrow')}>
	Switch to {barMode === 'narrow' ? 'wide' : 'narrow'}
</button>
<Movable.Root bind:layouts={barLayouts} mode={barMode} style="block-size: 20rem">
	<Movable.Region id="bar" as="nav" aria-label="Sections">
		{#snippet top()}
			<strong>Ledger</strong>
			{#each sections as section (section)}
				<a href="#{section.toLowerCase()}">{section}</a>
			{/each}
		{/snippet}
		{#snippet start()}
			<strong>Ledger</strong>
			<small>Sections</small>
			{#each sections as section (section)}
				<a href="#{section.toLowerCase()}">{section}</a>
			{/each}
		{/snippet}
	</Movable.Region>
	<Movable.Region id="content" as="main">
		<p>The shell is in {barMode} mode.</p>
	</Movable.Region>
</Movable.Root>
```

### Navigation drawer

In the narrow mode the navigation is a drawer: a modal dialog on its edge that the Trigger opens. It
closes on Escape, on a click outside it and when one of its links is followed. In the wide mode the
same region is an inline sidebar and the Trigger is not rendered.

```svelte
<script module lang="ts">
	import { defineAppShell } from '@tosic/uikit-svelte/app-shell';

	const Drawer = defineAppShell({
		main: 'content',
		regions: { content: {}, nav: { edges: ['start'], openable: true } },
		modes: ['narrow', 'wide']
	});
	const sections = ['Overview', 'Accounts', 'Reports'];
</script>

<script lang="ts">
	let drawerMode = $state<'narrow' | 'wide'>('narrow');
</script>

<button type="button" onclick={() => (drawerMode = drawerMode === 'narrow' ? 'wide' : 'narrow')}>
	Switch to {drawerMode === 'narrow' ? 'wide' : 'narrow'}
</button>
<Drawer.Root
	mode={drawerMode}
	style="block-size: 20rem"
	layouts={{
		narrow: [{ region: 'nav', edge: 'start', size: '16rem', presentation: 'drawer' }],
		wide: [{ region: 'nav', edge: 'start', size: '12rem' }]
	}}
>
	<Drawer.Region id="nav" as="nav" label="Navigation">
		{#snippet start()}
			<strong>Ledger</strong>
			{#each sections as section (section)}
				<a href="#{section.toLowerCase()}">{section}</a>
			{/each}
		{/snippet}
	</Drawer.Region>
	<Drawer.Region id="content" as="main">
		<Drawer.Trigger for="nav" modes={['narrow']}>
			{#snippet children({ attachment })}
				<button type="button" {@attach attachment}>Menu</button>
			{/snippet}
		</Drawer.Trigger>
		<p>The shell is in {drawerMode} mode.</p>
	</Drawer.Region>
</Drawer.Root>
```

### Moving regions

The controller from `use()` moves regions: `move` docks one on another edge and `setPresentation`
changes how it is shown, and both write the layout to `bind:layouts`. The tools render one snippet on
`start` and `end`, so that move only re-places them. On `top` and `bottom` they render their bar
instead, and that change runs in a view transition, which the themes animate by naming each region.
The buttons are a small component inside Root, since `use()` reads the shell from the context of a
component below Root: `AppShellMoveCommands.svelte`, whose source follows the example, gets
`Dockable.use`, calls it and then `move('tools', edge)` or `setPresentation('tools', 'stack')`.

```svelte
<script module lang="ts">
	import { defineAppShell, type AppShellLayouts } from '@tosic/uikit-svelte/app-shell';
	import AppShellMoveCommands from './AppShellMoveCommands.svelte';

	const Dockable = defineAppShell({
		main: 'content',
		regions: {
			content: {},
			header: { edges: ['top'] },
			tools: { edges: ['top', 'bottom', 'start', 'end'] }
		}
	});
	const tools = ['Select', 'Draw', 'Measure'];
</script>

<script lang="ts">
	let dockLayouts = $state<AppShellLayouts<typeof Dockable.definition>>({
		default: [
			{ region: 'header', edge: 'top' },
			{ region: 'tools', edge: 'start', size: '10rem' }
		]
	});
</script>

<Dockable.Root bind:layouts={dockLayouts} style="block-size: 20rem">
	<Dockable.Region id="header" as="header">
		{#snippet top()}<strong>Ledger</strong>{/snippet}
	</Dockable.Region>
	<Dockable.Region id="tools" as="aside" aria-label="Tools">
		{#snippet start({ edge })}
			<strong>Tools</strong>
			<small>Docked on {edge}</small>
			{#each tools as tool (tool)}
				<button type="button">{tool}</button>
			{/each}
		{/snippet}
		{#snippet top({ edge })}
			<strong>Tools</strong>
			{#each tools as tool (tool)}
				<button type="button">{tool}</button>
			{/each}
			<small>Docked on {edge}</small>
		{/snippet}
	</Dockable.Region>
	<Dockable.Region id="content" as="main">
		<AppShellMoveCommands use={Dockable.use} />
		<p>
			The tools are docked on {dockLayouts.default.find(({ region }) => region === 'tools')?.edge}.
		</p>
	</Dockable.Region>
</Dockable.Root>
```

`AppShellMoveCommands.svelte`:

```svelte
<!--
	The "Move to …" commands of the "Moving regions" example. `use()` reads its shell from the context
	of a component below Root, so the example passes `Dockable.use` in and the commands call it here.
-->
<script lang="ts">
	import { untrack } from 'svelte';
	import type { AppShellController, AppShellEdge } from '@tosic/uikit-svelte/app-shell';

	/** The part of the story's definition the commands rely on: `tools` docks on any edge. */
	type ToolsShell = {
		main: 'content';
		regions: { content: object; tools: { edges: readonly AppShellEdge[] } };
	};

	type Props = {
		use: () => Pick<AppShellController<ToolsShell>, 'move' | 'setPresentation'>;
	};

	let { use }: Props = $props();

	const shell = untrack(() => use());
	const edges: AppShellEdge[] = ['top', 'start', 'end', 'bottom'];
</script>

<div role="group" aria-label="Move the tools">
	{#each edges as edge (edge)}
		<button type="button" onclick={() => shell.move('tools', edge)}>Move to {edge}</button>
	{/each}
	<button type="button" onclick={() => shell.setPresentation('tools', 'stack')}>
		Lay over the content
	</button>
	<button type="button" onclick={() => shell.setPresentation('tools', 'inline')}>
		Beside the content
	</button>
</div>
```
