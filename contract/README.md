# contract

The source of truth both workspaces read. Plain JSON, outside both the pnpm and Cargo workspaces.

- `classes.json`: every component's part class names and the `data-*` state attributes it sets.
- `tokens.schema.json`: the token names a theme must define.
- `fixtures/`: sample design systems (upwell, plus a minimal test one) that both theme compilers run
  against, so CI can check they produce identical values.

`@tosic/uikit-contract` generates TypeScript types from these files; the Rust crates read them at
build time. A change here that isn't regenerated on both sides fails CI.
