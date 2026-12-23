# @tosic/uikit-astro

Headless Astro components rendering the contract's markup: static HTML first, with small scripts
where they make a component better. They look like nothing until a theme styles them, and one theme
styles these and the Svelte components.

Needs Astro 7.5.3 or later. Every component has its own import path; there is no root entry.

```astro
---
import { Badge } from '@tosic/uikit-astro/badge';
---

<Badge variant="success">Reconciled</Badge>
```

## Adding a component

Copy `src/components/badge/`. A component `<name>` (kebab-case, as in `contract/components/`) needs:

1. `src/components/<name>/`
   - `<Name>.astro`: a comment, the props, the content and the markup. The comment starts with the
     description, which Storybook shows, followed by the `@component` and `@example` tags.
   - `types.ts`: the props, from `HTMLAttributes` and the shared types in `@tosic/uikit-core/markup`.
   - `index.ts`: exports the component and its public types.
   - `<Name>.test.ts`: renders it with `renderRoot`, or `render` when the root is not enough, and
     checks it with `expectContract`.
   - `<Name>.types.astro`: correct uses, and wrong ones marked `@ts-expect-error`.
   - `<name>.css`, only for structural rules, imported in the frontmatter of `<Name>.astro`.
     Rules shared with Svelte live in core as `./structure/<name>.css` and are imported the same way.
2. An entry in `exports` of `package.json`.
3. A page `src/pages/<name>.astro` in `apps/astro-playground`, and a use on its `index.astro`.
4. Stories in `apps/astro-storybook/stories/components/<Name>.stories.ts`; its README says how.

The helpers in `src/internal/` cover what every component shares:

| Helper                          | Use it for                                                                                                                                     |
| ------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `attributes(rest, own)`         | the root's attributes: the consumer's, overridden by the component's                                                                           |
| `requireContent`, `findContent` | content given as a slot, or as a prop or a slot of the same name                                                                               |
| `announcedContent`              | the default slot of an announced component, which a `polite` one may leave empty                                                               |
| `rejectContent`                 | throwing for content between the tags of a component that takes none                                                                           |
| `<Content of={content} />`      | showing what those two return, instead of a `<slot />`                                                                                         |
| `styles(style, own)`            | the consumer's `style` with the custom properties a component sets                                                                             |
| `OwnedAttributes<Names>`        | typing the attributes a component owns, so they cannot be set                                                                                  |
| `uid(Astro.request, name)`      | ids that connect elements, when the consumer gives none. Components on a partial page or in a `transition:persist` element need an explicit id |
| `enhance(selector, attachment)` | running a core attachment from a `<script>`, also on markup added later                                                                        |

```astro
---
const { title, ...rest } = Astro.props;
const heading = await requireContent('Banner', Astro.slots, 'title', { prop: title });
const actions = await findContent('Banner', Astro.slots, 'actions');
---

<div {...attributes(rest, { 'data-ui-banner': '' })}>
	<strong>
		<Content of={heading} />
	</strong>
	{actions && (
		<div>
			<Content of={actions} />
		</div>
	)}
</div>
```

Tests share the checks of `src/test/expect.ts`: use `expectForwarded` for what reaches the root.

Blank content, such as a forwarded slot nobody filled, counts as not given. For content that is a
function, pass its arguments: `{ args: [control] }`.

Field takes such a function, which renders its control:

```astro
<Field label="Email">{(control: FieldControlProps) => <Input type="email" {...control} />}</Field>
```

The function must be all there is between the tags. With another expression beside it, Astro does
not pass the arguments and Field throws. Markup or text beside it is dropped without an error, so put
it in the `label` or `description` slot instead.

Code that needs a browser is tested in `*.browser.test.ts`, which runs in Chromium. Other tests run
in Node.
