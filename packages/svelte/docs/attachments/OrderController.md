# OrderController

<!-- Generated from this package's TypeScript declarations and Storybook stories. Do not edit by hand. -->

The exports documented here come from `@tosic/uikit-svelte/attachments`.

## API

### createOrderController

Creates the bridge between a sortable and your data. Pass `items` to read the current id order
and `move` to apply a requested reorder; the controller tracks `pending` and `error` reactively
and refuses overlapping moves. Hand the result to `createSortable({ order })`, or call
`order.move(id, index)` directly from your own controls.

```ts
function createOrderController<Id extends SortableId>(
	options: OrderControllerOptions<Id>
): OrderController<Id>;
```

### OrderControllerOptions<Id extends SortableId>

Options for `createOrderController`.

| Option  | Type                  | Default | Description                                                                                                 |
| ------- | --------------------- | ------- | ----------------------------------------------------------------------------------------------------------- |
| `items` | `() => readonly Id[]` |         | Reads the current ids in display order. Called on every access, so it may read reactive state.              |
| `move`  | `OrderMutation<Id>`   |         | Applies a move to your data. The controller never changes the list itself; `items` must reflect the result. |

### SortableId

Stable identity of a sortable item. Must be unique within one sortable and not change when items reorder.

```ts
type SortableId = string | number;
```

### OrderMutation<Id extends SortableId>

Applies a reorder to your data, synchronously or by returning a promise. A rejection or throw
is reported as the order's `error` and, for sortable gestures, to `onError`.

```ts
type OrderMutation<Id extends SortableId> = (intent: ReorderIntent<Id>) => void | Promise<unknown>;
```

### ReorderIntent<Id extends SortableId>

A requested move of one item, expressed against stable ids. Indexes refer to the list as it
is now (`fromIndex`) and as it will be after the move (`toIndex`).

| Member      | Type     | Default | Description                                                                       |
| ----------- | -------- | ------- | --------------------------------------------------------------------------------- |
| `activeId`  | `Id`     |         | The item being moved.                                                             |
| `fromIndex` | `number` |         | Current index of the item in the ordered list.                                    |
| `toIndex`   | `number` |         | Index the item will have after the move, clamped into the list bounds.            |
| `beforeId?` | `Id`     |         | The item that will directly follow the moved one; undefined when it lands last.   |
| `afterId?`  | `Id`     |         | The item that will directly precede the moved one; undefined when it lands first. |

### OrderController<Id extends SortableId>

Bridges a sortable to your data: exposes the ordered ids, turns a requested move into a
`ReorderIntent`, runs your mutation and tracks its pending and error state.

| Member    | Type                                                   | Default | Description                                                                                                                                                                                                                                                                          |
| --------- | ------------------------------------------------------ | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `ids`     | `readonly Id[]`                                        |         | Current ids in display order, as returned by `items`.                                                                                                                                                                                                                                |
| `pending` | `boolean`                                              |         | True while a `move` mutation is in flight. Reactive; sortable gestures are disabled while it is true.                                                                                                                                                                                |
| `error`   | `unknown`                                              |         | The error from the last failed `move`, cleared when the next move starts. Reactive.                                                                                                                                                                                                  |
| `move`    | `(activeId: Id, toIndex: number) => Promise<void>`     |         | Moves an item to `toIndex` (the index it will have afterwards, clamped to the list) by calling your mutation, then resolves. Resolves without calling it when the index is unchanged. Rejects with the mutation's error, and throws if the id is unknown or another move is pending. |
| `intent`  | `(activeId: Id, toIndex: number) => ReorderIntent<Id>` |         | Computes the `ReorderIntent` for moving an item without applying it. Throws if the id is unknown.                                                                                                                                                                                    |

## Examples

### Move buttons

```svelte
<script lang="ts">
	import { createOrderController } from '@tosic/uikit-svelte/attachments';

	type Account = { id: string; label: string };
	let accounts = $state<Account[]>([
		{ id: 'household', label: 'Household' },
		{ id: 'savings', label: 'Savings' },
		{ id: 'travel', label: 'Travel' }
	]);
	let lastIntent = $state('No moves yet');
	const order = createOrderController({
		items: () => accounts.map((account) => account.id),
		move: async (intent) => {
			// Stands in for a server round trip, so `pending` is visible.
			await new Promise((resolve) => setTimeout(resolve, 300));
			const moved = accounts.find((account) => account.id === intent.activeId);
			if (!moved) return;
			const next = accounts.filter((account) => account !== moved);
			next.splice(intent.toIndex, 0, moved);
			accounts = next;
			lastIntent = `${intent.activeId}: ${intent.fromIndex} → ${intent.toIndex}`;
		}
	});
</script>

<div class="example" aria-busy={order.pending}>
	<ol>
		{#each accounts as account, index (account.id)}
			<li>
				<strong>{account.label}</strong>
				<button
					type="button"
					disabled={index === 0 || order.pending}
					onclick={() => order.move(account.id, index - 1)}
				>
					Move up
				</button>
				<button
					type="button"
					disabled={index === accounts.length - 1 || order.pending}
					onclick={() => order.move(account.id, index + 1)}
				>
					Move down
				</button>
			</li>
		{/each}
	</ol>
	<output>{order.pending ? 'Saving…' : lastIntent}</output>
</div>
```
