# Reference: @tosic/uikit-svelte/floating

<!-- Generated from this package's TypeScript declarations and Storybook stories. Do not edit by hand. -->

The exports documented here come from `@tosic/uikit-svelte/floating`.

## API

### createFloatingLayer

Creates an imperative, anchored floating layer for tooltips, popovers, menus and listboxes. The
layer is mounted into `document.body` (or the anchor's enclosing open `<dialog>`) on `show()`,
positioned with flip and viewport clamping, and re-positioned on window and visual viewport
resize and scroll and when the anchor or layer resizes. It sets `data-placement` to the
placement actually used and `data-ready` once first positioned. Owners wire `show`/`hide` to
their own triggers and must call `destroy()` on cleanup.

```ts
function createFloatingLayer(options: FloatingLayerOptions): FloatingLayerController;
```

**Example**

```ts
const layer = createFloatingLayer({
	anchor: button,
	content: menuSnippet,
	role: 'menu',
	placement: 'bottom'
});
button.addEventListener('click', () => (layer.open ? layer.hide() : layer.show()));
// later: layer.destroy();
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

### FloatingLayerOptions

Options for `createFloatingLayer`.

| Option                 | Type                             | Default                 | Description                                                                                                                                      |
| ---------------------- | -------------------------------- | ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `anchor`               | `HTMLElement`                    |                         | Element the layer is positioned against.                                                                                                         |
| `content`              | `Snippet`                        |                         | Snippet rendered inside the layer each time it is shown.                                                                                         |
| `id?`                  | `string`                         | `a generated unique id` | DOM id of the layer element, for `aria-describedby`, `aria-controls` and similar.                                                                |
| `role?`                | `AriaRole`                       |                         | ARIA role of the layer element, such as `'tooltip'`, `'dialog'` or `'listbox'`. No role by default.                                              |
| `ariaLabel?`           | `string`                         |                         | Accessible name of the layer.                                                                                                                    |
| `ariaLabelledby?`      | `string`                         |                         | Id of the element that names the layer.                                                                                                          |
| `ariaMultiselectable?` | `boolean`                        | `false`                 | Sets `aria-multiselectable` on the layer; for a multi-select listbox.                                                                            |
| `context?`             | `Map<unknown, unknown>`          |                         | Svelte context map made available to `content`, since the layer is mounted outside the anchor's component tree.                                  |
| `kind?`                | `FloatingLayerKind`              | `'custom'`              | Category exposed as `data-kind` on the layer for theming.                                                                                        |
| `placement?`           | `FloatingPlacement`              | `'top'`                 | Preferred side or corner. The layer flips or shifts to stay in the viewport.                                                                     |
| `offset?`              | `number`                         | `8`                     | Distance between anchor and layer, in pixels. Negative values count as 0.                                                                        |
| `viewportPadding?`     | `number`                         | `8`                     | Minimum distance from the viewport edge, in pixels. Negative values count as 0.                                                                  |
| `maxWidth?`            | `number \| string`               | `'20rem'`               | Maximum layer width as a CSS length, or a number of pixels.                                                                                      |
| `maxHeight?`           | `number \| string`               |                         | Maximum height of the dedicated floating content scroller. Omit for caller-owned scrolling.                                                      |
| `matchAnchorWidth?`    | `boolean`                        |                         | Keeps the floating layer at least as wide as its anchor.                                                                                         |
| `interactive?`         | `boolean`                        | `false`                 | Lets the pointer hit the layer: sets `data-interactive`, which turns structural `pointer-events` back on (layers ignore the pointer by default). |
| `onPointerEnter?`      | `() => void`                     |                         | Called when the pointer enters the layer.                                                                                                        |
| `onPointerLeave?`      | `() => void`                     |                         | Called when the pointer leaves the layer.                                                                                                        |
| `onKeyDown?`           | `(event: KeyboardEvent) => void` |                         | Called for key presses that occur inside the layer.                                                                                              |

### FloatingLayerKind

Semantic category of a floating layer, exposed as its `data-kind` for theming.

```ts
type FloatingLayerKind = 'tooltip' | 'popover' | 'menu' | 'listbox' | 'custom';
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

### FloatingLayerController

Handle returned by `createFloatingLayer`.

| Member       | Type                       | Default | Description                                                                                                  |
| ------------ | -------------------------- | ------- | ------------------------------------------------------------------------------------------------------------ |
| `element`    | `HTMLElement \| undefined` |         | The mounted layer element, or undefined while hidden.                                                        |
| `open`       | `boolean`                  |         | True while the layer is mounted. Not reactive.                                                               |
| `show`       | `() => void`               |         | Mounts and positions the layer. Does nothing if it is already open or destroyed.                             |
| `hide`       | `() => void`               |         | Unmounts the layer and stops tracking the anchor. The controller can show it again.                          |
| `reposition` | `() => void`               |         | Recomputes the position now. Called automatically on resize, scroll and size changes; needs a visible layer. |
| `destroy`    | `() => void`               |         | Hides the layer and makes the controller permanently inert.                                                  |

### FloatingPosition

Result of `computeFloatingPosition`. Coordinates are viewport pixels for the layer's top-left corner.

| Member      | Type                | Default | Description                                                                                     |
| ----------- | ------------------- | ------- | ----------------------------------------------------------------------------------------------- |
| `x`         | `number`            |         | Left edge of the layer, in viewport pixels.                                                     |
| `y`         | `number`            |         | Top edge of the layer, in viewport pixels.                                                      |
| `placement` | `FloatingPlacement` |         | Placement actually used, which differs from the preferred one when it flipped.                  |
| `arrowX?`   | `number`            |         | Arrow offset from the layer's left edge, in pixels. Set for `top` and `bottom` placements only. |
| `arrowY?`   | `number`            |         | Arrow offset from the layer's top edge, in pixels. Set for `left` and `right` placements only.  |
