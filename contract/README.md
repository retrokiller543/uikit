# contract

The source of truth both workspaces read. Plain JSON, outside both the pnpm and Cargo workspaces.

- `components/<component>.json`: one file per component, named in kebab-case, listing the markup a
  theme can rely on. `component.schema.json` describes the format.
- `tokens.schema.json`: the token names a theme must define.
- `fixtures/`: sample design systems (upwell, plus a minimal test one) that both theme compilers run
  against, so CI can check they produce identical values.

## Component files

```json
{
	"$schema": "../component.schema.json",
	"component": "Button",
	"root": "data-ui-button",
	"parts": { "label": "data-ui-button-label", "icon": "data-ui-button-icon" },
	"state": {
		"data-variant": ["primary", "secondary", "tertiary", "danger", "ghost"],
		"data-loading": "boolean"
	}
}
```

- `root`: the attribute on the component's root element, `data-ui-<component>`.
- `parts`: each part's camelCase name and its attribute, `data-ui-<component>-<part>`. `{}` when the
  root is the only element.
- `state`: each `data-*` state attribute and its values. An array lists the allowed values; a
  `"boolean"` state is present (empty or `"true"`) or absent; a `"string"` state holds free text,
  such as an id.

ARIA and native attributes are not listed: they follow from the component's semantics, not from a
theme's needs.

A component's tests check its rendered markup against its file with `expectContract(root, name)`
from `packages/svelte/src/lib/test/contract.ts`. The check fails on any `data-ui-*` attribute that
isn't the root or a part, any `data-*` attribute that isn't a listed state, and any state value
outside its list. The same file's tests hold every contract to the naming rules above.

Nothing generates code from these files yet. TypeScript types in `@tosic/uikit-contract` and the
Rust side's build-time reading wait until a consumer needs them.
