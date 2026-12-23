# @tosic/uikit-astro

Headless Astro components. Headless means they ship behaviour, accessibility and markup, and no
look. The output is static HTML first, with small scripts where they make a component better. These
components and the Svelte ones of `@tosic/uikit-svelte` render the same markers and parts. One theme
fits both if it reads checked, mixed and placeholder state with native selectors, as
[Theming](#theming) describes.

## Installing

The package is not published to npm yet.

- Its peer dependency is `astro` `^7.5.3`: Astro 7.5.3 or a later 7 release.
- It depends on `@tosic/uikit-core`, the kit's framework-free code.
- It ships source: `.astro` and TypeScript files.

Every component has its own import path, such as
`import { Badge } from '@tosic/uikit-astro/badge';`. There is no root entry.

Each component is in `src/components/<name>/` in the installed package. The comment at the top of
each `.astro` file describes it, and `types.ts` next to it has its prop types.

In the table, "name" means that `aria-label` or `aria-labelledby` gives the element its accessible
name. A name in _italics_ is a slot; `default` is the content between the tags. Props marked `*`
are required. Native attributes go through to the element.

| Component (import path)                                  | For                                 | Props and slots                                                                                              |
| -------------------------------------------------------- | ----------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `Badge` (`/badge`)                                       | Short, passive status               | `variant`, _default_\*                                                                                       |
| `Banner` (`/banner`)                                     | A titled message                    | `title`\*, `headingLevel`, `variant`, `announcement`, _default_, _icon_, _actions_                           |
| `Breadcrumbs` (`/breadcrumbs`)                           | The path to the current page        | `items`\*, `item`, `separator`, name\*                                                                       |
| `Button` (`/button`)                                     | An action, or a link with `href`    | `label`, `href`, `type`, `variant`, `size`, `shape`, `fullWidth`, `loading`, `iconPlacement`, _icon_         |
| `Callout` (`/callout`)                                   | A short message in the page         | `variant`, `announcement`, _default_, _icon_                                                                 |
| `Card`, `CardHeader`, `CardBody`, `CardFooter` (`/card`) | A surface that groups content       | `variant`, `size`, `href`, _body_, _header_, _footer_, _media_, _default_; with `href`: _label_\*, _actions_ |
| `Checkbox` (`/checkbox`)                                 | One yes or no choice                | `label`, `description`, `checked`, `indeterminate`                                                           |
| `CheckboxGroup` (`/checkbox-group`)                      | Several choices from a list         | `options`\*, `legend`\*, `name`, `value` (an array), `required`, `disabled`, `form`, `option`                |
| `EmptyState` (`/empty-state`)                            | Says that there is nothing to show  | `title`\*, `headingLevel`, _description_, _illustration_, _actions_                                          |
| `Field`, `Input` (`/field`)                              | A labelled control; a native input  | Field: `label`\*, `description`, `controlId`, `required`, `disabled`, `issues`, `errors`, _default_\*        |
| `Meter` (`/meter`)                                       | A measurement within a range        | `value`\*, `min`, `max`, `low`, `high`, `optimum`, name\*                                                    |
| `PageHeader` (`/page-header`)                            | The top of a page                   | _title_\*, _breadcrumbs_, _eyebrow_, _description_, _metadata_, _actions_                                    |
| `ProgressBar` (`/progress-bar`)                          | Progress of a task                  | `value`, `max`, name\*                                                                                       |
| `RadioGroup` (`/radio-group`)                            | One choice from a list              | `options`\*, `legend`\*, `name`, `value`, `required`, `disabled`, `form`, `option`                           |
| `Select` (`/select`)                                     | One choice from a dropdown          | `options`\*, `placeholder`, `value`                                                                          |
| `Separator` (`/separator`)                               | A break between sections            | `orientation`                                                                                                |
| `Skeleton`, `SkeletonLines` (`/skeleton`)                | Placeholders while content loads    | `width`, `height`, `minWidth`, `shape`; `lines`, `width`, `lastLineWidth`                                    |
| `Spinner` (`/spinner`)                                   | A loading indicator                 | `label`                                                                                                      |
| `Steps` (`/steps`)                                       | Where each step of a process stands | `steps`\*, `step`, `statusLabels`, `orientation`                                                             |
| `Switch` (`/switch`)                                     | An on or off setting                | `label`\*, `description`, `checked`, `size`                                                                  |
| `Tag` (`/tag`)                                           | A category or value                 | `variant`, `removeLabel`, _default_\*                                                                        |
| `Textarea` (`/textarea`)                                 | A native multi-line text field      | `value`                                                                                                      |
| `ValidationSummary` (`/validation-summary`)              | Lists the problems of a form        | `issues`\*, `title`, `context`, `headingLevel`, `issue`                                                      |

The entries of the list props are:

- `Breadcrumbs` `items`: `{ id, label, href?, current? }`. Without `current`, the last item is the
  current page.
- `Steps` `steps`: `{ id, label, description?, status, href? }`. `status` is `complete`,
  `current`, `upcoming`, `blocked`, `invalid` or `optional`.
- `RadioGroup` and `CheckboxGroup` `options`: `{ value, label, description?, disabled? }`.
- `Select` `options`: `{ value, label, disabled? }`, or a group `{ label, options, disabled? }`.
- `ValidationSummary` `issues`: `{ targetId, message, label? }`. `targetId` is the id of the
  control, its label or its Field.
- `Field` `issues`: `{ message, path? }`.

Ids in `items` and `steps`, and the `value`s in the `options` of RadioGroup and CheckboxGroup, must
be non-empty and unique, or rendering throws. Select checks nothing. Keep its values unique, because
every option equal to `value` is rendered as selected.

## Theming

A theme is CSS that you bring. It selects `data-*` attributes. A component sets no class of its own;
your `class` goes to the root element.

Every component marks its root with `data-ui-<component>`, such as `data-ui-page-header`, and its
parts with `data-ui-<component>-<part>`.

| Root `data-ui-…`     | Parts (suffix to the root attribute)                                                    | State attributes                                                                                                                                                     |
| -------------------- | --------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `badge`              |                                                                                         | `data-variant`: neutral, accent, info, success, warning, danger                                                                                                      |
| `banner`             | `icon`, `content`, `title`, `body`, `actions`                                           | `data-variant`: neutral, info, success, warning, danger; `data-announcement`, `data-has-icon`                                                                        |
| `breadcrumbs`        | `item`, `separator`                                                                     | `data-current` on the current item                                                                                                                                   |
| `button`             | `label`, `icon`, `spinner`                                                              | `data-variant`: primary, secondary, tertiary, danger, ghost; `data-size`; `data-shape`: default, square, circle; `data-icon-only`, `data-full-width`, `data-loading` |
| `callout`            | `icon`, `content`                                                                       | `data-variant` (as banner), `data-announcement`                                                                                                                      |
| `card`               | `header`, `body`, `footer`, `media`, `link`, `link-label`, `actions`                    | `data-variant`: outlined, elevated; `data-size`; `data-linked`                                                                                                       |
| `checkbox`           | `control`, `label`, `description`                                                       | `data-disabled`                                                                                                                                                      |
| `checkbox-group`     | `legend`, `options`, `option`, `input`, `label`, `description`                          | `data-disabled`, `data-required`                                                                                                                                     |
| `empty-state`        | `illustration`, `content`, `title`, `description`, `actions`                            |                                                                                                                                                                      |
| `field`              | `label`, `control`, `description`, `errors`                                             | `data-invalid`, `data-required`, `data-disabled`                                                                                                                     |
| `input`              |                                                                                         |                                                                                                                                                                      |
| `meter`              |                                                                                         |                                                                                                                                                                      |
| `page-header`        | `breadcrumbs`, `main`, `copy`, `eyebrow`, `title`, `description`, `metadata`, `actions` |                                                                                                                                                                      |
| `progress-bar`       |                                                                                         | `data-state`: determinate, indeterminate                                                                                                                             |
| `radio-group`        | `legend`, `options`, `option`, `input`, `label`, `description`                          | `data-disabled`                                                                                                                                                      |
| `select`             | `placeholder`                                                                           |                                                                                                                                                                      |
| `separator`          |                                                                                         | `data-orientation`: horizontal, vertical                                                                                                                             |
| `skeleton`           | `block`; `SkeletonLines` has `data-ui-skeleton-lines`                                   | `data-shape`: rectangle, rounded, circle                                                                                                                             |
| `spinner`            | `indicator`, `label`                                                                    | `data-state`: labelled, decorative                                                                                                                                   |
| `steps`              | `item`, `marker`, `content`, `label`, `description`, `status`                           | `data-orientation`; `data-status` on each item                                                                                                                       |
| `switch`             | `control`, `label`, `description`                                                       | `data-size`: small, medium, large; `data-disabled`                                                                                                                   |
| `tag`                | `remove`                                                                                | `data-variant` (as badge)                                                                                                                                            |
| `textarea`           |                                                                                         |                                                                                                                                                                      |
| `validation-summary` | `title`, `context`, `issues`, `issue`, `link`, `label`                                  | `data-issue-count`                                                                                                                                                   |

`data-size` is small, medium or large everywhere it appears.

Checkbox, Switch, RadioGroup and CheckboxGroup render no `data-state`, and Select renders no
`data-placeholder`. The browser already knows these states, so style them with its selectors:

```css
[data-ui-checkbox-control]:indeterminate {
	opacity: 0.6;
}

[data-ui-radio-group-option]:has(:checked) {
	font-weight: bold;
}

[data-ui-select]:has([data-ui-select-placeholder]:checked) {
	color: GrayText;
}
```

Write theme rules as global CSS, such as an imported stylesheet. A scoped `<style>` of your own
component does not reach the parts that a kit component renders.

The only CSS in the package is structural, for Card, Skeleton and Spinner: what they need to work,
such as visually hidden text. It is in the `uikit-structure` cascade layer. If your theme uses
layers, declare them after that one; CSS outside any layer wins over it anyway.

## Content

A _slot_ is a place where a component puts content that you give it. Some content can be given as a
text prop or as a slot of the same name: `title` (Banner, EmptyState, ValidationSummary), `label`
(Button, Checkbox, Field, Switch), `description` (Checkbox, Field, Switch) and `legend`
(RadioGroup, CheckboxGroup). Use the prop for text and the slot for markup. Other parts are slots
only. `context`, `placeholder`, `statusLabels`, Spinner's `label` and Tag's `removeLabel` are props
only.

```astro
---
import { Banner } from '@tosic/uikit-astro/banner';
import { Button } from '@tosic/uikit-astro/button';
---

<Banner variant="warning" title="Bank connection needs attention">
	<p>Reconnect the account to continue importing transactions.</p>
	<Button slot="actions" label="Reconnect" />
</Banner>

<Banner>
	<Fragment slot="title">
		Imports are <em>paused</em>
	</Fragment>
	They resume on Monday.
</Banner>

<Button aria-label="Add transaction" shape="circle">
	<svg slot="icon" viewBox="0 0 20 20" aria-hidden="true">
		<path d="M10 4v12M4 10h12" stroke="currentColor"></path>
	</svg>
</Button>
```

- Giving both the prop and the slot throws an error while rendering.
- Giving neither throws when the content is required. TypeScript cannot check slots, so
  `astro check` does not report a missing one.
- In a slot, and in a prop that has a slot of the same name, blank content counts as not given: an
  empty string, or only whitespace and HTML comments. An empty slot, such as one your wrapper
  forwards without anyone filling it, is blank too. A blank optional part of this kind is not
  rendered. `context` and the `description` of an option or a step are rendered as given.

Required: the content between the tags of Badge, Tag and the Card parts, and of Banner and Callout
unless `announcement="polite"`, where a script may fill it later; the `title` of Banner, EmptyState
and PageHeader; the `legend` of the groups; the `label` of Switch and Field; and the `label` of
Button and Checkbox unless `aria-label` or `aria-labelledby` names the element. Card takes a `body`
slot or content between the tags, not both. `header`, `footer` and `media` need `body`. `label` and
`actions` need `href`, and `href` needs `label`.

Only Badge, Banner, Callout, Card, CardHeader, CardBody, CardFooter, Field and Tag take content
between their tags, which for Field is a function. All other components throw if they get some,
unless it is blank.

## Templates

A _template_ is a component that you pass as a prop to render one part of another component. It
receives the data as named props. Fields of an entry are not spread into props of their own.

| Component           | Prop        | The template receives                             | Its props type                   |
| ------------------- | ----------- | ------------------------------------------------- | -------------------------------- |
| `Breadcrumbs`       | `item`      | `item`, `id`, `index`, `count`, `current`         | `BreadcrumbItemTemplateProps`    |
| `Breadcrumbs`       | `separator` | `index`, `previousItem`, `nextItem`               | `BreadcrumbSeparatorContext`     |
| `Steps`             | `step`      | `step`, `index`, `count`, `number`, `statusLabel` | `StepsTemplateProps`             |
| `ValidationSummary` | `issue`     | `issue`                                           | `ValidationSummaryTemplateProps` |
| `RadioGroup`        | `option`    | `option`, `selected`, `disabled`                  | `RadioGroupTemplateProps`        |
| `CheckboxGroup`     | `option`    | `option`, `selected`, `disabled`                  | `CheckboxGroupTemplateProps`     |
| `Field`             | `errors`    | `issues`                                          | `FieldErrorsTemplateProps`       |

Each type is exported from the component's import path. A template is checked against the data you
pass, extra fields included. ValidationSummary's `issue` template is the exception: its `issue` has
only the listed fields. `selected` is what the server renders; it does not change in the browser.

A template that renders inside a link or a `<label>` must not hold links, buttons or other controls:
`issue`, `option`, `item` of an entry with `href`, and `step` of a step with `href`.

```astro
---
import { Steps } from '@tosic/uikit-astro/steps';
import StepDetails from './_StepDetails.astro';
---

<Steps
	aria-label="Order progress"
	step={StepDetails}
	steps={[
		{ id: 'placed', label: 'Placed', status: 'complete', due: 'Monday' },
		{ id: 'packed', label: 'Packed', status: 'current', due: 'Tuesday' }
	]}
/>
```

The template is a file beside the page. Its name starts with `_` so that Astro does not make a page
of it:

```astro
---
import type { StepsItem, StepsTemplateProps } from '@tosic/uikit-astro/steps';

type Props = StepsTemplateProps<StepsItem & { due: string }>;

const { step } = Astro.props;
---

<strong>{step.label}</strong>
<small>Due {step.due}</small>
```

## Forms

The form controls are native elements. `value` and `checked` say what the server renders. After
that the form owns the values: the browser submits them, and a form reset restores what the server
rendered. There is no `bind:` and no change callback.

A `Button` has `type="button"` unless you set it, so give a submit button `type="submit"`.

```astro
---
import { Button } from '@tosic/uikit-astro/button';
import { Checkbox } from '@tosic/uikit-astro/checkbox';
import { CheckboxGroup } from '@tosic/uikit-astro/checkbox-group';
import { Field, Input, type FieldControlProps } from '@tosic/uikit-astro/field';
import { Select } from '@tosic/uikit-astro/select';
---

<form method="get">
	<Field label="Account name" required>
		{(control: FieldControlProps) => <Input name="name" {...control} />}
	</Field>
	<Field label="Currency" required>
		{(control: FieldControlProps) => (
			<Select
				name="currency"
				placeholder="Choose a currency"
				options={[
					{ value: 'sek', label: 'Swedish krona' },
					{ value: 'eur', label: 'Euro' }
				]}
				{...control}
			/>
		)}
	</Field>
	<CheckboxGroup
		legend="Notify me by (choose at least one)"
		name="channels"
		required
		options={[
			{ value: 'email', label: 'Email' },
			{ value: 'push', label: 'Push' }
		]}
	/>
	<Checkbox name="terms" value="accepted" label="Accept the terms" required />
	<Button label="Save account" type="submit" />
</form>
```

**Field.** The content of Field is a function. Field calls it with the _wiring_: the `id` and ARIA
attributes that connect the control to the label, description and errors, and `required` and
`disabled`. Spread it onto the control last. Set `required` and `disabled` on Field, not on the
control, because the spread overrides them. Type the parameter as `FieldControlProps`.

The function must be all there is between the tags. With another expression beside it, Astro does
not pass the arguments and Field throws. Markup or text beside it is dropped without an error, so put
it in the `label` or `description` slot instead. Field also throws when the function is not called,
or reads nothing of the wiring.

To show validation problems, pass both `issues` and the `errors` template. The types require the
two together. The errors region is rendered whenever `errors` is given, so a script can fill it
later. Where the issues come from is up to your app. ValidationSummary lists the issues of a whole
form and links to each control. It renders nothing for an empty list and does not move focus by
itself.

```astro
---
import { Button } from '@tosic/uikit-astro/button';
import { Field, Input, type FieldControlProps } from '@tosic/uikit-astro/field';
import { ValidationSummary } from '@tosic/uikit-astro/validation-summary';
import FieldErrors from './_FieldErrors.astro';

const issues = [{ message: 'Enter an email address.' }];
---

<ValidationSummary
	issues={issues.map((issue) => ({ ...issue, targetId: 'email', label: 'Email' }))}
/>
<form method="get">
	<Field label="Email" controlId="email" issues={issues} errors={FieldErrors}>
		{(control: FieldControlProps) => <Input type="email" name="email" {...control} />}
	</Field>
	<Button label="Save" type="submit" />
</form>
```

The template of that page:

```astro
---
import type { FieldErrorsTemplateProps } from '@tosic/uikit-astro/field';

type Props = FieldErrorsTemplateProps;

const { issues } = Astro.props;
---

{issues.map((issue) => (
	<p>{issue.message}</p>
))}
```

**Select.** Without `value`, the browser selects the placeholder, or else the first enabled option.
A `value` that no option has counts as none. With `required`, the placeholder is disabled and blocks
submission; without it, the placeholder submits an empty value.

**RadioGroup without `name`.** A name is derived from `id` or generated, so that the radios form a
group. That name is what gets submitted, so pass `name` when the server reads the value.

**CheckboxGroup.** Without `name` the boxes submit nothing. `required` means "at least one". HTML
cannot express that, so a script does. **With JavaScript off, or before the script has loaded, the
form submits with nothing ticked.** The server must check it, as it must check every submitted
value. The script looks again after a `change` event and a form reset. If your own script sets
`checked`, dispatch `change` on the box.

**Checkbox and Switch.** `class` goes to the root element and every other attribute to the input. A
form reset also resets a Switch that has no `name`, so keep a switch that applies a setting at once
outside forms.

## Ids

Components that connect elements generate ids such as `ui-field-1`, counted per request, so that
building a page again gives the same HTML. These are Banner, Checkbox, Switch, RadioGroup,
CheckboxGroup, Field and ValidationSummary. An `id` you pass is used instead; for Field, `controlId`
sets the id of the control. On Checkbox and Switch, `id` is the id of the input.

Give these components an `id` of your own in two places, where the counter cannot know the rest of
the page:

- a partial page (`export const partial = true`), and any other HTML that your app fetches and
  inserts into a page;
- an element with `transition:persist`, which keeps its id when `<ClientRouter />` moves it into a
  page that may count to the same one.

In a server island (`server:defer`) the ids also get a random part, so that they do not collide with
the page's. Server islands are not tested in a built site. Only the id function has a test for them.

## Scripts and events

Four components have a script. Astro adds it to the pages that import the component. The rest are
HTML and CSS.

| Component         | The script                             | Without it, or before it loads              |
| ----------------- | -------------------------------------- | ------------------------------------------- |
| Button            | Ignores clicks while loading           | A loading button still acts, and can submit |
| Checkbox          | Applies `indeterminate`                | The box is not shown as mixed               |
| CheckboxGroup     | Applies `required`                     | The form submits with nothing ticked        |
| ValidationSummary | Scrolls to and focuses a link's target | The link still jumps to the target          |

Components dispatch no events of their own and take no callbacks. Listen to native events: `click`,
`change`, `input`, `submit` and `reset`. For example, Tag's `removeLabel` adds a button, and your
script removes the tag when it is clicked. Listen on `document`, as below, and the listener also
covers markup added later. The second listener skips a submit that an earlier listener prevented.
The third clears the loading state that the second one set, when Back restores the page from the
back/forward cache. An app that submits with fetch clears it itself.

```astro
---
import { Button } from '@tosic/uikit-astro/button';
import { Tag } from '@tosic/uikit-astro/tag';
---

<Tag removeLabel="Remove Groceries">Groceries</Tag>

<form method="get">
	<Button label="Search" type="submit" />
</form>

<script>
	const submitted = new Set<Element>();

	document.addEventListener('click', (event) => {
		const remove = (event.target as Element).closest('[data-ui-tag-remove]');

		remove?.closest('[data-ui-tag]')?.remove();
	});

	document.addEventListener('submit', (event) => {
		const button = event.submitter;

		if (event.defaultPrevented || !button?.matches('[data-ui-button]')) return;

		button.setAttribute('data-loading', '');
		button.setAttribute('aria-busy', 'true');
		button.setAttribute('aria-disabled', 'true');
		submitted.add(button);
	});

	window.addEventListener('pageshow', (event) => {
		if (!event.persisted) return;

		for (const button of submitted) {
			button.removeAttribute('data-loading');
			button.removeAttribute('aria-busy');
			button.removeAttribute('aria-disabled');
		}

		submitted.clear();
	});
</script>
```

**Loading Button.** `loading` sets `data-loading`, `aria-busy` and `aria-disabled`, and renders an
empty spinner part for the theme to draw. The button stays focusable. While `data-loading` is set,
a click submits no form and reaches no bubble-phase listener. A capture-phase listener on an
ancestor still sees it. A submit button that the server renders as loading still submits until the
script has loaded. Your script can switch `data-loading` on and off, as above; it then sets the ARIA
attributes itself, and the spinner part is not added. Button announces nothing: announce progress in
your own live region.

**Checkbox `indeterminate`.** The script applies it once. It leaves a box that the user has already
changed. Clicking the box clears the state, and a form reset does not bring it back.

**View transitions and added markup.** The scripts also attach to elements added later, such as
those of a new page under `<ClientRouter />` or HTML your app inserts.

**`<template>`.** Astro can leave a component's script out of a page when the first use of that
component is inside the slot of a kit component and inside a `<template>`. Use the component once
outside the `<template>` as well.

## Differences from the Svelte package

| Svelte                                                         | Astro                                                                   |
| -------------------------------------------------------------- | ----------------------------------------------------------------------- |
| `children` snippet                                             | The content between the tags                                            |
| A snippet, such as `actions`                                   | A slot of the same name                                                 |
| A snippet with arguments, such as `item` or `step`             | A template: a component prop of the same name, with named props         |
| Field's `control` snippet                                      | A function between the tags                                             |
| Field's `errors` snippet                                       | An `errors` template that receives `issues`                             |
| Field's `field` prop (SvelteKit remote forms)                  | Not available; pass `issues`                                            |
| `bind:value`, `defaultValue`, `bind:checked`, `defaultChecked` | `value` and `checked`, which are initial values                         |
| `onchange`, `onvaluechange`                                    | Native `change` events                                                  |
| Tag's `onremove`                                               | A native `click` on `[data-ui-tag-remove]`; your script removes the tag |
| Steps' `selectable` and `onselect`                             | `href` on the step                                                      |
| ValidationSummary's `navigator` and `onnavigate`               | Not available; listen to the link's `click`                             |
| `data-state` on Checkbox, Switch and the group options         | Not rendered; use `:checked` and `:indeterminate`                       |
| `data-placeholder` on Select                                   | Not rendered; use `:has([data-ui-select-placeholder]:checked)`          |
| Changing `loading` updates the ARIA attributes and spinner     | Your script sets `data-loading` and the ARIA attributes                 |

The Svelte package also has components that this package does not.
