# StepFlow

<!-- Generated from this package's TypeScript declarations and Storybook stories. Do not edit by hand. -->

The exports documented here come from `@tosic/uikit-svelte/step-flow`, `@tosic/uikit-svelte/steps`, `@tosic/uikit-svelte`.

## API

### StepFlow

A linear flow of steps, one panel at a time, such as a sign-up or checkout wizard. Give `items`
(`{ id, label, description?, content, when?, validate? }`) and an accessible name, `aria-label`
or `aria-labelledby`; the root is a `role="group"`. Each step's `content` snippet receives the
scope: `state` and `setState`, `current`, `steps`, `next()`, `previous()`, `goTo(id)`,
`canPrevious`, `canNext`, `pending`, `completed` and `error`.

`state` is the flow's data: `when(state)` decides whether a step belongs to the flow, and
`validate(state)` checks it. Bind `state` to see what `scope.setState` writes. Ids must be
non-empty and unique, and `initialStep` must name a step; StepFlow throws otherwise.

Navigation is linear. `next()` first runs the browser's constraint validation on the active
panel's `input`, `select` and `textarea` (not those of a nested StepFlow) and reports the first
invalid one, then the step's `validate`, which returns `true` or `{ message, focusId? }`, or a
promise of either. A valid step moves to the next eligible one; on the last, `oncomplete` runs.
A throwing validator or completion shows the matching `labels` text and the user can retry.
`previous()` and `goTo(id)` do not validate, and `goTo` reaches only earlier eligible steps. Only
one validation or completion runs at a time: meanwhile the root is `aria-busy` and the next button
`loading`. A change to the state (deep changes too), the steps or the current step makes a running
result stale, so it is discarded, and clears the error and the completion. When the current step
stops being eligible, the first eligible step takes over and `onstepchange` reports
`'eligibility'`. With no eligible step the flow shows `labels.empty`.

After a navigation focus moves to the new panel, a `<section tabindex="-1">` named by its
heading. After an error it moves to the `focusId` element when that sits in the active panel
and takes focus, otherwise to the error part, which the panel's `aria-describedby` references.
When the step holding focus disappears, focus moves to the panel that replaces it. A polite
status after the root announces `labels.pending` and `labels.completed`.

The progress is a `<nav>` named `labels.progress` around a Steps list of the eligible steps; the
earlier ones are buttons that call `goTo`. The `item` snippet replaces a step's text there, and
`actions` replaces the back and next buttons, which are kit Buttons. StepFlow renders no
`<form>` and its buttons are `type="button"`: to advance on submit, call `scope.next()` from your
form's submit handler.

The component ships structural CSS for the hidden status only. A theme styles
`[data-ui-step-flow]` (with `data-pending` and `data-completed`), its `progress`, `panel`,
`count`, `heading`, `description`, `content`, `error`, `empty` and `actions` parts, the Steps
list inside the progress, and the Buttons inside the actions.

**Example**

```svelte
<script lang="ts">
	import { StepFlow, type StepFlowScope, type StepFlowStep } from '@tosic/uikit-svelte/step-flow';

	type Account = { name: string; business: boolean };
	let account = $state<Account>({ name: '', business: false });
	const steps: StepFlowStep<Account>[] = [
		{ id: 'name', label: 'Your name', content: name },
		{ id: 'company', label: 'Company', content: company, when: (state) => state.business },
		{ id: 'review', label: 'Review', content: review }
	];
</script>

{#snippet name(scope: StepFlowScope<Account>)}
	<label>
		Name
		<input
			required
			value={scope.state.name}
			oninput={(event) => scope.setState({ ...scope.state, name: event.currentTarget.value })}
		/>
	</label>
{/snippet}
{#snippet company()}<p>Company details</p>{/snippet}
{#snippet review(scope: StepFlowScope<Account>)}<p>Ready, {scope.state.name}.</p>{/snippet}

<StepFlow items={steps} bind:state={account} aria-label="Create account" />
```

**Props:** `StepFlowProps`

### StepFlowScope<State extends object, Id extends string = string>

The state and navigation each step's content and the snippets receive.

| Member        | Type                                                            | Default | Description                                                                               |
| ------------- | --------------------------------------------------------------- | ------- | ----------------------------------------------------------------------------------------- |
| `state`       | `Readonly<State>`                                               |         | The flow's state. Replace it through `setState` rather than mutating it.                  |
| `setState`    | `(state: State \| ((state: Readonly<State>) => State)) => void` |         | Replaces the state, which also updates a bound `state` prop.                              |
| `current`     | `Id \| undefined`                                               |         | Id of the current step; `undefined` when no step is eligible.                             |
| `steps`       | `readonly StepFlowStepInfo<Id>[]`                               |         | Every declared step, eligible or not.                                                     |
| `next`        | `() => Promise<boolean>`                                        |         | Validates the current step, then goes to the next one, or on the last calls `oncomplete`. |
| `previous`    | `() => Promise<boolean>`                                        |         | Goes to the eligible step before the current one, without validating.                     |
| `goTo`        | `(id: Id) => Promise<boolean>`                                  |         | Goes to an eligible step before the current one, without validating.                      |
| `canPrevious` | `boolean`                                                       |         | Whether `previous` can run now.                                                           |
| `canNext`     | `boolean`                                                       |         | Whether `next` can run now.                                                               |
| `pending`     | `boolean`                                                       |         | Whether a validation or completion is running.                                            |
| `completed`   | `boolean`                                                       |         | Whether the flow completed and nothing has changed since.                                 |
| `error`       | `StepFlowError \| undefined`                                    |         | The error of the last `next`, until the state, the steps or the current step change.      |

### StepFlowStepInfo<Id extends string = string>

What the scope tells about each declared step, eligible or not.

| Member         | Type      | Default | Description                                                 |
| -------------- | --------- | ------- | ----------------------------------------------------------- |
| `id`           | `Id`      |         | The step's id.                                              |
| `label`        | `string`  |         | The step's label.                                           |
| `description?` | `string`  |         | The step's description.                                     |
| `index`        | `number`  |         | Position among the declared steps.                          |
| `count`        | `number`  |         | Number of declared steps.                                   |
| `eligible`     | `boolean` |         | Whether the step belongs to the flow for the current state. |
| `current`      | `boolean` |         | Whether the step is the current one.                        |
| `completed`    | `boolean` |         | Whether the step is eligible and before the current one.    |

### StepFlowError

A failed validation or completion: the message shown, and an element of the panel to focus.

| Member     | Type     | Default | Description                                                                             |
| ---------- | -------- | ------- | --------------------------------------------------------------------------------------- |
| `message`  | `string` |         | Text shown in the error part and referenced by the panel's `aria-describedby`.          |
| `focusId?` | `string` |         | Id of an element inside the active panel to focus; the error part gets focus otherwise. |

### StepFlowStep<State extends object, Id extends string = string>

One step of a `StepFlow`.

| Member         | Type                                                                            | Default | Description                                                                                   |
| -------------- | ------------------------------------------------------------------------------- | ------- | --------------------------------------------------------------------------------------------- |
| `id`           | `Id`                                                                            |         | Stable identity: the element ids derive from it. Non-empty and unique.                        |
| `label`        | `string`                                                                        |         | The panel's heading and the step's text in the progress.                                      |
| `description?` | `string`                                                                        |         | Supporting text below the heading, referenced by the panel's `aria-describedby`.              |
| `content`      | `Snippet<[StepFlowScope<State, Id>]>`                                           |         | Renders the panel's content, with the flow's scope.                                           |
| `when?`        | `(state: Readonly<State>) => boolean`                                           |         | Whether the step belongs to the flow for this state; read again whenever the state changes.   |
| `validate?`    | `(state: Readonly<State>) => StepFlowValidation \| Promise<StepFlowValidation>` |         | Checks the step before `next` leaves it. A throw or rejection shows `labels.validationError`. |

### StepFlowValidation

What a step's `validate` returns, at once or in a promise: `true`, or the error to show.

```ts
type StepFlowValidation = true | StepFlowError;
```

### StepFlowProps<State extends object, Id extends string = string>

Props of `StepFlow`. It needs exactly one accessible name. `class` and every other
attribute go to the root element.

| Member          | Type                                                         | Default                   | Description                                                                                                                                                                                                                                               |
| --------------- | ------------------------------------------------------------ | ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `state?`        | `State`                                                      | `{}`                      | The flow's state, passed to `when`, `validate` and the scope. Bind it to see `setState`.                                                                                                                                                                  |
| `initialStep?`  | `NoInfer<Id>`                                                | `the first eligible step` | The step to start on, read once. It must exist; StepFlow throws otherwise.                                                                                                                                                                                |
| `labels?`       | `Partial<StepFlowLabels>`                                    |                           | Replaces any of the English texts.                                                                                                                                                                                                                        |
| `onstepchange?` | `(event: StepFlowChangeEvent<NoInfer<Id>>) => void`          |                           | Called after the current step changed.                                                                                                                                                                                                                    |
| `oncomplete?`   | `(state: Readonly<NoInfer<State>>) => void \| Promise<void>` |                           | Called when `next` on the last step validated. A throw or rejection shows `labels.completionError` and the user can retry. A change to the state or the steps while it runs discards its result, so the user finishes again; the callback is not aborted. |

Also takes every `HTMLAttributes<HTMLDivElement>` member except `children`, `role`, `aria-busy`, `aria-label`, `aria-labelledby`, `onchange` and every member of `DataDrivenAuthoring<StepFlowSource<State, Id>, StepFlowTemplates<State, Id>>`.

Takes exactly one alternative of `AccessibleName`.

### AccessibleName

Exactly one way to name an element: a literal label or a reference to visible text. Giving both,
or neither, is a type error.

Exactly one of these alternatives applies.

**Alternative 1**

| Member             | Type     | Default | Description                                |
| ------------------ | -------- | ------- | ------------------------------------------ |
| `aria-label`       | `string` |         | Accessible name announced for the element. |
| `aria-labelledby?` | `never`  |         | Not allowed together with `aria-label`.    |

**Alternative 2**

| Member            | Type     | Default | Description                                          |
| ----------------- | -------- | ------- | ---------------------------------------------------- |
| `aria-label?`     | `never`  |         | Not allowed together with `aria-labelledby`.         |
| `aria-labelledby` | `string` |         | ID reference to visible text that names the element. |

### DataDrivenAuthoring<Source extends object, Templates extends object = object>

Data owns collection structure; optional snippets customize its presentation.

```ts
type DataDrivenAuthoring<Source extends object, Templates extends object = object> = Source &
	Templates & {
		children?: never;
	};
```

### StepFlowSource<State extends object, Id extends string>

The data a `StepFlow` renders.

| Member  | Type                                 | Default | Description                                                                       |
| ------- | ------------------------------------ | ------- | --------------------------------------------------------------------------------- |
| `items` | `readonly StepFlowStep<State, Id>[]` |         | The steps, in order. Ids must be non-empty and unique; StepFlow throws otherwise. |

### StepFlowTemplates<State extends object, Id extends string>

How a `StepFlow` lets a consumer customize its presentation.

| Member     | Type                                                           | Default | Description                                                                                                                                                                                                   |
| ---------- | -------------------------------------------------------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `item?`    | `Snippet<[StepFlowStep<State, Id>, StepFlowScope<State, Id>]>` |         | Renders a step's content in the progress, in place of its label. It replaces the text, so render the label too, and it renders inside a button for earlier steps, so it must not contain interactive content. |
| `actions?` | `Snippet<[StepFlowScope<State, Id>]>`                          |         | Renders the actions in place of the back and next buttons.                                                                                                                                                    |

### StepFlowLabels

The text StepFlow shows. Pass any of them to `labels` to replace the English default.

| Member            | Type                                       | Default                           | Description                                      |
| ----------------- | ------------------------------------------ | --------------------------------- | ------------------------------------------------ |
| `back`            | `string`                                   | `'Back'`                          | The previous button.                             |
| `continue`        | `string`                                   | `'Continue'`                      | The next button before the last step.            |
| `finish`          | `string`                                   | `'Finish'`                        | The next button on the last step.                |
| `pending`         | `string`                                   | `'Working…'`                      | Announced while a validation or completion runs. |
| `completed`       | `string`                                   | `'Completed'`                     | Announced once the flow completed.               |
| `progress`        | `string`                                   | `'Progress'`                      | Names the progress navigation.                   |
| `empty`           | `string`                                   | `'No steps are available.'`       | Shown when no step is eligible.                  |
| `validationError` | `string`                                   | `'Unable to validate this step.'` | Shown when a validator throws or rejects.        |
| `completionError` | `string`                                   | `'Unable to complete.'`           | Shown when `oncomplete` throws or rejects.       |
| `status`          | `StepsStatusLabels`                        | `Steps' English texts`            | The progress's status texts, as a complete set.  |
| `stepCount`       | `(index: number, count: number) => string` | `Step ${index + 1} of ${count}`   | The position shown above the heading.            |

### StepsStatusLabels

The visible text of every status. A set replaces the English defaults as a whole.

Also takes every member of `Record<StepsStatus, string>`.

### StepsStatus

Where a step stands: `complete` is finished, `current` is the one active step, `upcoming` is
required but not started, `blocked` waits on an outside condition, `invalid` needs correcting,
and `optional` has not started and may be skipped.

```ts
type StepsStatus = 'complete' | 'current' | 'upcoming' | 'blocked' | 'invalid' | 'optional';
```

### StepFlowChangeEvent<Id extends string = string>

Passed to `onstepchange` after the current step has changed.

| Member     | Type                   | Default | Description                                                 |
| ---------- | ---------------------- | ------- | ----------------------------------------------------------- |
| `current`  | `Id \| undefined`      |         | The new current step; `undefined` when no step is eligible. |
| `previous` | `Id \| undefined`      |         | The step that was current before.                           |
| `source`   | `StepFlowChangeSource` |         | What moved the current step.                                |

### StepFlowChangeSource

What moved the current step: a scope call, or a step that stopped being eligible.

```ts
type StepFlowChangeSource = 'next' | 'previous' | 'goTo' | 'eligibility';
```

## Examples

### Default

```svelte
<script module lang="ts">
	import { StepFlow, type StepFlowStep } from '@tosic/uikit-svelte/step-flow';

	type Account = { name: string; business: boolean; company: string };
</script>

<script lang="ts">
	let account = $state<Account>({ name: '', business: false, company: '' });
	let events = $state<string[]>([]);
	const steps: StepFlowStep<Account>[] = [
		{
			id: 'name',
			label: 'Your name',
			description: 'As it appears on your card.',
			content: name,
			validate: (state) =>
				state.name.trim().toLowerCase() === 'taken'
					? { message: 'That name is taken.', focusId: 'story-name' }
					: true
		},
		{
			id: 'company',
			label: 'Company',
			content: company,
			when: (state) => state.business,
			// Simulates a server check.
			validate: (state) =>
				new Promise((resolve) =>
					setTimeout(() => resolve(state.company ? true : { message: 'Enter a company.' }), 800)
				)
		},
		{ id: 'review', label: 'Review', content: review }
	];
	function complete(): Promise<void> {
		return new Promise((resolve) => setTimeout(resolve, 800));
	}
</script>

<div class="frame">
	<StepFlow
		items={steps}
		bind:state={account}
		aria-label="Create account"
		oncomplete={complete}
		onstepchange={({ current, source }) => (events = [`${source}: ${current}`, ...events])}
	/>
	<p>events: {events.join(', ') || 'none'}</p>
</div>

{#snippet name(scope: Scope)}<label>
		Name (try “taken”)
		<input
			id="story-name"
			required
			value={scope.state.name}
			oninput={(event) => scope.setState({ ...scope.state, name: event.currentTarget.value })}
		/>
	</label>
	<label>
		<input
			type="checkbox"
			checked={scope.state.business}
			onchange={(event) =>
				scope.setState({ ...scope.state, business: event.currentTarget.checked })}
		/>
		Business account
	</label>{/snippet}

{#snippet company(scope: Scope)}<label>
		Company
		<input
			value={scope.state.company}
			oninput={(event) => scope.setState({ ...scope.state, company: event.currentTarget.value })}
		/>
	</label>{/snippet}

{#snippet review(scope: Scope)}<p>
		{scope.state.name}{scope.state.business ? `, ${scope.state.company}` : ''}. Finish to create the
		account.
	</p>{/snippet}
```

### Custom actions and progress items

```svelte
<script module lang="ts">
	import { StepFlow, type StepFlowStep } from '@tosic/uikit-svelte/step-flow';

	type Account = { name: string; business: boolean; company: string };
</script>

<script lang="ts">
	let submitted = $state(0);
	const steps: StepFlowStep<Account>[] = [
		{
			id: 'name',
			label: 'Your name',
			description: 'As it appears on your card.',
			content: name,
			validate: (state) =>
				state.name.trim().toLowerCase() === 'taken'
					? { message: 'That name is taken.', focusId: 'story-name' }
					: true
		},
		{
			id: 'company',
			label: 'Company',
			content: company,
			when: (state) => state.business,
			// Simulates a server check.
			validate: (state) =>
				new Promise((resolve) =>
					setTimeout(() => resolve(state.company ? true : { message: 'Enter a company.' }), 800)
				)
		},
		{ id: 'review', label: 'Review', content: review }
	];
	function complete(): Promise<void> {
		return new Promise((resolve) => setTimeout(resolve, 800));
	}
</script>

<div class="frame">
	<form
		onsubmit={(event) => {
			event.preventDefault();
			submitted += 1;
		}}
	>
		<StepFlow items={steps} aria-label="Create account, custom" oncomplete={complete}>
			{#snippet item(step, scope)}
				{step.label}{scope.current === step.id ? ' (here)' : ''}
			{/snippet}
			{#snippet actions(scope)}
				<button type="button" disabled={!scope.canPrevious} onclick={scope.previous}>
					Previous
				</button>
				<button type="submit" disabled={!scope.canNext} onclick={() => void scope.next()}>
					{scope.pending ? 'Checking…' : 'Next'}
				</button>
			{/snippet}
		</StepFlow>
	</form>
	<p>form submits: {submitted}</p>
</div>

{#snippet name(scope: Scope)}<label>
		Name (try “taken”)
		<input
			id="story-name"
			required
			value={scope.state.name}
			oninput={(event) => scope.setState({ ...scope.state, name: event.currentTarget.value })}
		/>
	</label>
	<label>
		<input
			type="checkbox"
			checked={scope.state.business}
			onchange={(event) =>
				scope.setState({ ...scope.state, business: event.currentTarget.checked })}
		/>
		Business account
	</label>{/snippet}

{#snippet company(scope: Scope)}<label>
		Company
		<input
			value={scope.state.company}
			oninput={(event) => scope.setState({ ...scope.state, company: event.currentTarget.value })}
		/>
	</label>{/snippet}

{#snippet review(scope: Scope)}<p>
		{scope.state.name}{scope.state.business ? `, ${scope.state.company}` : ''}. Finish to create the
		account.
	</p>{/snippet}
```

### Localized

```svelte
<script module lang="ts">
	import { StepFlow, type StepFlowStep } from '@tosic/uikit-svelte/step-flow';

	type Account = { name: string; business: boolean; company: string };
</script>

<script lang="ts">
	const steps: StepFlowStep<Account>[] = [
		{
			id: 'name',
			label: 'Your name',
			description: 'As it appears on your card.',
			content: name,
			validate: (state) =>
				state.name.trim().toLowerCase() === 'taken'
					? { message: 'That name is taken.', focusId: 'story-name' }
					: true
		},
		{
			id: 'company',
			label: 'Company',
			content: company,
			when: (state) => state.business,
			// Simulates a server check.
			validate: (state) =>
				new Promise((resolve) =>
					setTimeout(() => resolve(state.company ? true : { message: 'Enter a company.' }), 800)
				)
		},
		{ id: 'review', label: 'Review', content: review }
	];
</script>

<div class="frame">
	<StepFlow
		items={steps}
		aria-label="Skapa konto"
		labels={{
			back: 'Tillbaka',
			continue: 'Fortsätt',
			finish: 'Klar',
			pending: 'Arbetar…',
			completed: 'Klart',
			progress: 'Förlopp',
			stepCount: (index, count) => `Steg ${index + 1} av ${count}`,
			status: {
				complete: 'Klar',
				current: 'Pågår',
				upcoming: 'Kommande',
				blocked: 'Blockerad',
				invalid: 'Ogiltig',
				optional: 'Valfri'
			}
		}}
	/>
</div>

{#snippet name(scope: Scope)}<label>
		Name (try “taken”)
		<input
			id="story-name"
			required
			value={scope.state.name}
			oninput={(event) => scope.setState({ ...scope.state, name: event.currentTarget.value })}
		/>
	</label>
	<label>
		<input
			type="checkbox"
			checked={scope.state.business}
			onchange={(event) =>
				scope.setState({ ...scope.state, business: event.currentTarget.checked })}
		/>
		Business account
	</label>{/snippet}

{#snippet company(scope: Scope)}<label>
		Company
		<input
			value={scope.state.company}
			oninput={(event) => scope.setState({ ...scope.state, company: event.currentTarget.value })}
		/>
	</label>{/snippet}

{#snippet review(scope: Scope)}<p>
		{scope.state.name}{scope.state.business ? `, ${scope.state.company}` : ''}. Finish to create the
		account.
	</p>{/snippet}
```
