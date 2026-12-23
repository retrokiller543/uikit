# Contributing to @tosic/uikit-astro

The [README](./README.md) is for people who use the package, and ships with it. This file is for
people who add or change components. It is not published.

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
5. A row in the component and attribute tables of [README.md](./README.md).

## Shared helpers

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

Blank content, such as a forwarded slot nobody filled, counts as not given. For content that is a
function, pass its arguments: `{ args: [control] }`.

## Tests

Tests share the checks of `src/test/expect.ts`: use `expectForwarded` for what reaches the root.

Code that needs a browser is tested in `*.browser.test.ts`, which runs in Chromium. Other tests run
in Node.

## README examples

Every `astro` example in the README is a file in `apps/astro-playground/src/pages/readme/`, and a
playground test fails when the two differ or a file is unused. Change the file first, then copy it
into the README.
