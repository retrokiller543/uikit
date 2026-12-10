# Reference: @tosic/uikit-svelte/floating

<!-- Generated from this package's TypeScript declarations and Storybook stories. Do not edit by hand. -->

The exports documented here come from `@tosic/uikit-svelte/floating`.

## API

### createFloatingLayer

Turns an element into an anchored floating layer on the native Popover API, and returns its
controller. Nothing is shown until `update` receives an anchor with `open` not `false`; the layer
then enters the top layer, is positioned against the anchor with flip and viewport clamping, and
follows window and visual viewport resize and scroll and size changes of the anchor and itself.
It gets `data-placement` for the placement used and `data-ready` once positioned; a direct
`[data-ui-floating-arrow]` child is moved to point at the anchor, and with `maxHeight` it gets
`data-scroll` and its direct `[data-ui-floating-content]` child scrolls.

When the browser closes the layer `onDismiss` reports why (see `FloatingDismissSource`).
Whenever it closes with focus inside, focus returns to the anchor, unless an outside press closed
it; a press on the anchor itself leaves the closing to the anchor's own click handler, which for
touch arrives in a later task. The element is the caller's: render it in place, right after its
trigger, so `'auto'` layers opened inside it keep it open. Components use the
`floatingLayer` attachment; call this directly only for an element built imperatively, and
call `destroy()` on cleanup.

Building your own layer:

- The element must carry `data-ui-floating-layer`. The structural CSS keyed on it undoes the
  browser's popover centring (`inset`, `margin`); without it the computed position is wrong.
- The controller keeps the `popover` attribute in step with `mode` and owns the inline `left`,
  `top` and `min-width`; don't change them yourself.
- Write `popover="auto"` or `popover="manual"` (matching `mode`) in the server-rendered markup.
  Until the script runs, a closed popover is hidden by the browser; a layer without the attribute
  is hidden by the structural CSS.
- The browser's popover border, padding and background stay until a theme resets them. A theme
  that sets `display` on the layer must scope it to `:popover-open`, or put it on the content
  child, or the closed layer shows.
- A component that closes the layer on its own Escape handling must `preventDefault()` that
  keydown, or the browser also closes the next close watcher (an enclosing popover or dialog).
- Escape closes the topmost `'auto'` layer first. A layer opened without user activation (on
  hover, after an async step) joins the previous close watcher's group, so one Escape can close
  both.
- `data-kind` is the theme's hook for the layer's role: by convention `'tooltip'`, `'popover'`,
  `'menu'` or `'listbox'`.

```ts
function createFloatingLayer(element: HTMLElement): FloatingLayerController;
```

**Example**

```ts
const panel = document.createElement('div');

panel.popover = 'auto';
panel.dataset.uiFloatingLayer = '';
panel.dataset.kind = 'popover';
document.body.append(panel);

const layer = createFloatingLayer(panel);
layer.update({ anchor: button, placement: 'bottom', onDismiss: () => (open = false) });
// later: layer.destroy();
```

### floatingLayer

Attaches an anchored floating layer to an element the component renders in its own template,
right after its trigger: the native popover that tooltips, popovers, menus and listboxes are
built on. Pass a function returning the options; the layer shows and hides with `open`, and
placement, offset and size options update in place while it is open. See
`createFloatingLayer` for positioning, dismissal and focus return.

The element carries the layer's markup: `data-ui-floating-layer` (required: the structural CSS
that undoes the browser's popover centring keys on it), a `popover` attribute matching `mode` so
server-rendered markup stays hidden until it opens, a `data-kind` for themes, its role and ARIA,
and optional `data-ui-floating-content` and `data-ui-floating-arrow` children. Rendering it in
place keeps the tab order next to the trigger and keeps an enclosing `'auto'` layer open while
this one is open. From then on the attachment keeps `popover` in step with `mode` and owns the
inline `left`, `top` and `min-width`.

```ts
function floatingLayer(options: () => FloatingLayerOptions): Attachment<HTMLElement>;
```

**Example**

```svelte
<button bind:this={trigger} onclick={() => (open = !open)}>Account</button>
<div
	role="dialog"
	popover="auto"
	data-ui-floating-layer
	data-kind="popover"
	{@attach floatingLayer(() => ({
		anchor: trigger,
		open,
		placement: 'bottom',
		onDismiss: () => (open = false)
	}))}
>
	<div data-ui-floating-content>Balance: $1,240</div>
</div>
```

### computeFloatingPosition

Places a layer next to an anchor and keeps it in the viewport. Tries the preferred placement,
then its opposite and the perpendicular ones (corners try the other three corners) and takes the
first that fits inside the viewport padding, else the one overflowing least. The result is then
clamped into the padded viewport. All rectangles and the returned coordinates share one
coordinate space (viewport pixels).

```ts
function computeFloatingPosition(
	anchor: DOMRect,
	layer: DOMRect,
	preferred: FloatingPlacement,
	offset: number,
	viewportPadding: number,
	viewport: DOMRect
): FloatingPosition;
```

**Parameters**

- `anchor` Rectangle of the element the layer attaches to.

- `layer` Measured size of the layer.

- `preferred` Placement to try first.

- `offset` Gap between anchor and layer, in pixels.

- `viewportPadding` Minimum distance kept from the viewport edges, in pixels.

- `viewport` Visible area to fit into.

**Returns:** The layer's position, the placement used and, for side placements, an arrow offset.

### FloatingLayerController

Handle returned by `createFloatingLayer`.

| Member       | Type                                      | Default | Description                                                                                                 |
| ------------ | ----------------------------------------- | ------- | ----------------------------------------------------------------------------------------------------------- |
| `update`     | `(options: FloatingLayerOptions) => void` |         | Applies new options: shows or hides the layer for `open`, and repositions it in place while it stays open.  |
| `reposition` | `() => void`                              |         | Recomputes the position now. Called automatically on resize, scroll and size changes; needs an open layer.  |
| `destroy`    | `() => void`                              |         | Hides the layer, returns focus as a close does and stops all listeners. The controller is inert afterwards. |

### FloatingLayerOptions

Options for `floatingLayer` and `FloatingLayerController.update`.

| Option              | Type                                      | Default   | Description                                                                                                                                                                  |
| ------------------- | ----------------------------------------- | --------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `anchor`            | `HTMLElement \| undefined`                |           | Element the layer is positioned against; focus returns to it when the layer closes with focus inside. The layer stays hidden while it is undefined.                          |
| `open?`             | `boolean`                                 | `true`    | Whether the layer is shown.                                                                                                                                                  |
| `mode?`             | `FloatingLayerMode`                       | `'auto'`  | Popover API mode of the layer.                                                                                                                                               |
| `placement?`        | `FloatingPlacement`                       | `'top'`   | Preferred side or corner. The layer flips or shifts to stay in the viewport.                                                                                                 |
| `offset?`           | `number`                                  | `8`       | Distance between anchor and layer, in pixels. Negative values count as 0.                                                                                                    |
| `viewportPadding?`  | `number`                                  | `8`       | Minimum distance from the viewport edge, in pixels. Negative values count as 0.                                                                                              |
| `maxWidth?`         | `number \| string`                        | `'20rem'` | Maximum layer width as a CSS length, or a number of pixels. The viewport width minus its padding caps it too.                                                                |
| `maxHeight?`        | `number \| string`                        |           | Maximum height of the layer's `data-ui-floating-content` child, which then scrolls; the viewport height minus its padding caps it too. Omit for caller-owned scrolling.      |
| `matchAnchorWidth?` | `boolean`                                 | `false`   | Keeps the layer at least as wide as its anchor.                                                                                                                              |
| `onDismiss?`        | `(source: FloatingDismissSource) => void` |           | Called when the browser closed the layer, with what closed it, so the owner can sync its state. Not called when the owner closes it (`open: false`, no anchor, `destroy()`). |

### FloatingDismissSource

What closed a layer that its owner did not close. `'escape'`: the Escape key (the browser's close
request). `'outside'`: anything else the browser closes an `'auto'` layer for: a press outside it,
another `'auto'` layer opening that is not opened from inside it, a modal dialog opening outside
it, or an enclosing `'auto'` layer closing. The browser never closes a `'manual'` layer.

```ts
type FloatingDismissSource = 'escape' | 'outside';
```

### FloatingLayerMode

How the layer uses the Popover API; written to its `popover` attribute. `'auto'` layers close on
an outside press and on Escape (the browser closes the topmost one first, before an enclosing
modal dialog), and stay open while a layer opened inside them is open. `'manual'` layers close
only when their owner closes them: use it for tooltips, for a listbox whose combobox keeps focus
and for a component that turns off both Escape and outside dismissal.

```ts
type FloatingLayerMode = 'auto' | 'manual';
```

### FloatingPlacement

A side or a corner placement relative to the anchor.

```ts
type FloatingPlacement = FloatingSide | FloatingCorner;
```

### FloatingSide

Edge of the anchor a layer is placed against.

```ts
type FloatingSide = 'top' | 'right' | 'bottom' | 'left';
```

### FloatingCorner

Diagonal placement: outside the named corner of the anchor, touching neither axis centre.

```ts
type FloatingCorner = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
```

### FloatingPosition

Result of `computeFloatingPosition`. Coordinates are viewport pixels for the layer's top-left corner.

| Member      | Type                | Default | Description                                                                                     |
| ----------- | ------------------- | ------- | ----------------------------------------------------------------------------------------------- |
| `x`         | `number`            |         | Left edge of the layer, in viewport pixels.                                                     |
| `y`         | `number`            |         | Top edge of the layer, in viewport pixels.                                                      |
| `placement` | `FloatingPlacement` |         | Placement actually used, which differs from the preferred one when it flipped.                  |
| `arrowX?`   | `number`            |         | Arrow offset from the layer's left edge, in pixels. Set for `top` and `bottom` placements only. |
| `arrowY?`   | `number`            |         | Arrow offset from the layer's top edge, in pixels. Set for `left` and `right` placements only.  |
