# @tosic/uikit-svelte API documentation

<!-- Generated from this package's TypeScript declarations and Storybook stories. Do not edit by hand. -->

Headless Svelte 5 UI kit. Components ship behaviour, accessibility and markup, never a look: they render stable part classes and `data-*` state attributes, and a theme styles those. The only CSS the package ships is structural.

Each page below documents one component or attachment: its signatures, option tables, types and runnable examples. `reference/` holds the exports no example page covers.

## Import paths

- `@tosic/uikit-svelte`
- `@tosic/uikit-svelte/attachments`
- `@tosic/uikit-svelte/floating`

## Exports

| Export                       | Kind     | Import from                       | Documented in                                                                                                                                         |
| ---------------------------- | -------- | --------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `AutofocusOptions`           | type     | `@tosic/uikit-svelte/attachments` | [attachments/Autofocus](attachments/Autofocus.md#autofocusoptions)                                                                                    |
| `CollectionAuthoring`        | type     | `@tosic/uikit-svelte`             | [reference/index](reference/index.md#collectionauthoringsource-extends-object-templates-extends-object--object-composedextras-extends-object--object) |
| `CollectionItemState`        | type     | `@tosic/uikit-svelte`             | [reference/index](reference/index.md#collectionitemstate)                                                                                             |
| `ComposedAuthoring`          | type     | `@tosic/uikit-svelte`             | [reference/index](reference/index.md#composedauthoringforbidden-extends-object-extras-extends-object--object)                                         |
| `DataDrivenAuthoring`        | type     | `@tosic/uikit-svelte`             | [reference/index](reference/index.md#datadrivenauthoringsource-extends-object-templates-extends-object--object)                                       |
| `DragActivation`             | type     | `@tosic/uikit-svelte/attachments` | [attachments/Draggable](attachments/Draggable.md#dragactivation)                                                                                      |
| `DragCoordinates`            | type     | `@tosic/uikit-svelte/attachments` | [attachments/Draggable](attachments/Draggable.md#dragcoordinates)                                                                                     |
| `DragEvent`                  | type     | `@tosic/uikit-svelte/attachments` | [attachments/Draggable](attachments/Draggable.md#drageventdata--unknown)                                                                              |
| `DragModifier`               | type     | `@tosic/uikit-svelte/attachments` | [attachments/Draggable](attachments/Draggable.md#dragmodifierdata--unknown)                                                                           |
| `DragSession`                | type     | `@tosic/uikit-svelte/attachments` | [attachments/Draggable](attachments/Draggable.md#dragsessiondata--unknown)                                                                            |
| `DraggableController`        | type     | `@tosic/uikit-svelte/attachments` | [attachments/Draggable](attachments/Draggable.md#draggablecontroller)                                                                                 |
| `DraggableOptions`           | type     | `@tosic/uikit-svelte/attachments` | [attachments/Draggable](attachments/Draggable.md#draggableoptionsdata--unknown)                                                                       |
| `ErrorNavigator`             | type     | `@tosic/uikit-svelte/attachments` | [attachments/ErrorNavigator](attachments/ErrorNavigator.md#errornavigator)                                                                            |
| `ErrorNavigatorOptions`      | type     | `@tosic/uikit-svelte/attachments` | [attachments/ErrorNavigator](attachments/ErrorNavigator.md#errornavigatoroptions)                                                                     |
| `FloatingCorner`             | type     | `@tosic/uikit-svelte/floating`    | [attachments/Tooltip](attachments/Tooltip.md#floatingcorner)                                                                                          |
| `FloatingLayerController`    | type     | `@tosic/uikit-svelte/floating`    | [reference/floating](reference/floating.md#floatinglayercontroller)                                                                                   |
| `FloatingLayerKind`          | type     | `@tosic/uikit-svelte/floating`    | [reference/floating](reference/floating.md#floatinglayerkind)                                                                                         |
| `FloatingLayerOptions`       | type     | `@tosic/uikit-svelte/floating`    | [reference/floating](reference/floating.md#floatinglayeroptions)                                                                                      |
| `FloatingPlacement`          | type     | `@tosic/uikit-svelte/floating`    | [attachments/Tooltip](attachments/Tooltip.md#floatingplacement)                                                                                       |
| `FloatingPosition`           | type     | `@tosic/uikit-svelte/floating`    | [reference/floating](reference/floating.md#floatingposition)                                                                                          |
| `FloatingSide`               | type     | `@tosic/uikit-svelte/floating`    | [attachments/Tooltip](attachments/Tooltip.md#floatingside)                                                                                            |
| `FocusWithinChange`          | type     | `@tosic/uikit-svelte/attachments` | [attachments/FocusWithin](attachments/FocusWithin.md#focuswithinchange)                                                                               |
| `FocusWithinOptions`         | type     | `@tosic/uikit-svelte/attachments` | [attachments/FocusWithin](attachments/FocusWithin.md#focuswithinoptions)                                                                              |
| `HoverIntentController`      | type     | `@tosic/uikit-svelte/attachments` | [attachments/HoverIntent](attachments/HoverIntent.md#hoverintentcontroller)                                                                           |
| `HoverIntentOptions`         | type     | `@tosic/uikit-svelte/attachments` | [attachments/HoverIntent](attachments/HoverIntent.md#hoverintentoptions)                                                                              |
| `IntersectionObservation`    | type     | `@tosic/uikit-svelte/attachments` | [attachments/ObserveIntersection](attachments/ObserveIntersection.md#intersectionobservation)                                                         |
| `ObserveIntersectionOptions` | type     | `@tosic/uikit-svelte/attachments` | [attachments/ObserveIntersection](attachments/ObserveIntersection.md#observeintersectionoptions)                                                      |
| `ObserveResizeOptions`       | type     | `@tosic/uikit-svelte/attachments` | [attachments/ObserveResize](attachments/ObserveResize.md#observeresizeoptions)                                                                        |
| `OrderController`            | type     | `@tosic/uikit-svelte/attachments` | [attachments/OrderController](attachments/OrderController.md#ordercontrollerid-extends-sortableid)                                                    |
| `OrderControllerOptions`     | type     | `@tosic/uikit-svelte/attachments` | [attachments/OrderController](attachments/OrderController.md#ordercontrolleroptionsid-extends-sortableid)                                             |
| `OrderMutation`              | type     | `@tosic/uikit-svelte/attachments` | [attachments/OrderController](attachments/OrderController.md#ordermutationid-extends-sortableid)                                                      |
| `Point`                      | type     | `@tosic/uikit-svelte/attachments` | [attachments/Draggable](attachments/Draggable.md#point)                                                                                               |
| `ReorderIntent`              | type     | `@tosic/uikit-svelte/attachments` | [attachments/OrderController](attachments/OrderController.md#reorderintentid-extends-sortableid)                                                      |
| `ResizeObservation`          | type     | `@tosic/uikit-svelte/attachments` | [attachments/ObserveResize](attachments/ObserveResize.md#resizeobservation)                                                                           |
| `SelectableItemState`        | type     | `@tosic/uikit-svelte`             | [reference/index](reference/index.md#selectableitemstate)                                                                                             |
| `ShortcutOptions`            | type     | `@tosic/uikit-svelte/attachments` | [attachments/Shortcut](attachments/Shortcut.md#shortcutoptions)                                                                                       |
| `ShortcutScope`              | type     | `@tosic/uikit-svelte/attachments` | [attachments/Shortcut](attachments/Shortcut.md#shortcutscope)                                                                                         |
| `SkeletonAnimation`          | type     | `@tosic/uikit-svelte/attachments` | [attachments/Skeleton](attachments/Skeleton.md#skeletonanimation)                                                                                     |
| `SkeletonLength`             | type     | `@tosic/uikit-svelte/attachments` | [attachments/Skeleton](attachments/Skeleton.md#skeletonlength)                                                                                        |
| `SkeletonOptions`            | type     | `@tosic/uikit-svelte/attachments` | [attachments/Skeleton](attachments/Skeleton.md#skeletonoptions)                                                                                       |
| `SkeletonPromiseOptions`     | type     | `@tosic/uikit-svelte/attachments` | [attachments/Skeleton](attachments/Skeleton.md#skeletonpromiseoptions)                                                                                |
| `SnippetOrLabel`             | type     | `@tosic/uikit-svelte`             | [reference/index](reference/index.md#snippetorlabel)                                                                                                  |
| `SortableAutoScrollOptions`  | type     | `@tosic/uikit-svelte/attachments` | [attachments/Sortable](attachments/Sortable.md#sortableautoscrolloptions)                                                                             |
| `SortableController`         | type     | `@tosic/uikit-svelte/attachments` | [attachments/Sortable](attachments/Sortable.md#sortablecontrollerid-extends-sortableid)                                                               |
| `SortableHandleOptions`      | type     | `@tosic/uikit-svelte/attachments` | [attachments/Sortable](attachments/Sortable.md#sortablehandleoptions)                                                                                 |
| `SortableId`                 | type     | `@tosic/uikit-svelte/attachments` | [attachments/OrderController](attachments/OrderController.md#sortableid)                                                                              |
| `SortableInput`              | type     | `@tosic/uikit-svelte/attachments` | [attachments/Sortable](attachments/Sortable.md#sortableinput)                                                                                         |
| `SortableItemOptions`        | type     | `@tosic/uikit-svelte/attachments` | [attachments/Sortable](attachments/Sortable.md#sortableitemoptions)                                                                                   |
| `SortableLayout`             | type     | `@tosic/uikit-svelte/attachments` | [attachments/Sortable](attachments/Sortable.md#sortablelayout)                                                                                        |
| `SortableOptions`            | type     | `@tosic/uikit-svelte/attachments` | [attachments/Sortable](attachments/Sortable.md#sortableoptionsid-extends-sortableid)                                                                  |
| `SortableOrientation`        | type     | `@tosic/uikit-svelte/attachments` | [attachments/Sortable](attachments/Sortable.md#sortableorientation)                                                                                   |
| `SortableVisual`             | type     | `@tosic/uikit-svelte/attachments` | [attachments/Sortable](attachments/Sortable.md#sortablevisual)                                                                                        |
| `SortableVisualChange`       | type     | `@tosic/uikit-svelte/attachments` | [attachments/Sortable](attachments/Sortable.md#sortablevisualchangeid-extends-sortableid)                                                             |
| `SortableVisualState`        | type     | `@tosic/uikit-svelte/attachments` | [attachments/Sortable](attachments/Sortable.md#sortablevisualstateid-extends-sortableid)                                                              |
| `TooltipConfig`              | type     | `@tosic/uikit-svelte/attachments` | [attachments/Tooltip](attachments/Tooltip.md#tooltipconfig)                                                                                           |
| `TooltipContent`             | type     | `@tosic/uikit-svelte/attachments` | [attachments/Tooltip](attachments/Tooltip.md#tooltipcontent)                                                                                          |
| `TooltipOptions`             | type     | `@tosic/uikit-svelte/attachments` | [attachments/Tooltip](attachments/Tooltip.md#tooltipoptions)                                                                                          |
| `TooltipPlacement`           | type     | `@tosic/uikit-svelte/attachments` | [attachments/Tooltip](attachments/Tooltip.md#tooltipplacement)                                                                                        |
| `autofocus`                  | function | `@tosic/uikit-svelte/attachments` | [attachments/Autofocus](attachments/Autofocus.md#autofocus)                                                                                           |
| `computeFloatingPosition`    | function | `@tosic/uikit-svelte/floating`    | [reference/floating](reference/floating.md#computefloatingposition)                                                                                   |
| `createDraggable`            | function | `@tosic/uikit-svelte/attachments` | [attachments/Draggable](attachments/Draggable.md#createdraggable)                                                                                     |
| `createErrorNavigator`       | function | `@tosic/uikit-svelte/attachments` | [attachments/ErrorNavigator](attachments/ErrorNavigator.md#createerrornavigator)                                                                      |
| `createFloatingLayer`        | function | `@tosic/uikit-svelte/floating`    | [reference/floating](reference/floating.md#createfloatinglayer)                                                                                       |
| `createHoverIntent`          | function | `@tosic/uikit-svelte/attachments` | [attachments/HoverIntent](attachments/HoverIntent.md#createhoverintent)                                                                               |
| `createOrderController`      | function | `@tosic/uikit-svelte/attachments` | [attachments/OrderController](attachments/OrderController.md#createordercontroller)                                                                   |
| `createSortable`             | function | `@tosic/uikit-svelte/attachments` | [attachments/Sortable](attachments/Sortable.md#createsortable)                                                                                        |
| `distance`                   | function | `@tosic/uikit-svelte/attachments` | [attachments/Draggable](attachments/Draggable.md#distance)                                                                                            |
| `focusWithin`                | function | `@tosic/uikit-svelte/attachments` | [attachments/FocusWithin](attachments/FocusWithin.md#focuswithin)                                                                                     |
| `observeIntersection`        | function | `@tosic/uikit-svelte/attachments` | [attachments/ObserveIntersection](attachments/ObserveIntersection.md#observeintersection)                                                             |
| `observeResize`              | function | `@tosic/uikit-svelte/attachments` | [attachments/ObserveResize](attachments/ObserveResize.md#observeresize)                                                                               |
| `restrictToAxis`             | function | `@tosic/uikit-svelte/attachments` | [attachments/Draggable](attachments/Draggable.md#restricttoaxis)                                                                                      |
| `restrictToParent`           | function | `@tosic/uikit-svelte/attachments` | [attachments/Draggable](attachments/Draggable.md#restricttoparent)                                                                                    |
| `shortcut`                   | function | `@tosic/uikit-svelte/attachments` | [attachments/Shortcut](attachments/Shortcut.md#shortcut)                                                                                              |
| `skeleton`                   | function | `@tosic/uikit-svelte/attachments` | [attachments/Skeleton](attachments/Skeleton.md#skeleton)                                                                                              |
| `snapToGrid`                 | function | `@tosic/uikit-svelte/attachments` | [attachments/Draggable](attachments/Draggable.md#snaptogrid)                                                                                          |
| `snapToGridInParent`         | function | `@tosic/uikit-svelte/attachments` | [attachments/Draggable](attachments/Draggable.md#snaptogridinparent)                                                                                  |
| `tooltip`                    | function | `@tosic/uikit-svelte/attachments` | [attachments/Tooltip](attachments/Tooltip.md#tooltip)                                                                                                 |
