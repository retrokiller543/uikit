# Same recipes locally and in CI.

default: check test

install:
    pnpm install

check:
    pnpm format:check
    pnpm size
    pnpm -r --if-present check
    cargo fmt --all --check
    cargo clippy --workspace --all-targets -- -D warnings

test:
    pnpm -r --if-present test
    cargo test --workspace

build:
    pnpm -r --if-present build
    cargo build --workspace

format:
    pnpm format
    cargo fmt --all

size-update:
    pnpm size:update

# The Svelte Storybook with the minimal test theme (upwell and none in the toolbar) on http://localhost:6006.
storybook:
    pnpm --filter @uikit-apps/svelte-storybook dev

# The Astro Storybook on http://localhost:6007. Start it before `just storybook`,
# which then shows it in its sidebar.
storybook-astro:
    pnpm --filter @uikit-apps/astro-storybook dev

# Regenerate the Svelte package's API docs in packages/svelte/docs.
docs:
    pnpm --filter @uikit-apps/svelte-storybook run docs

# Use the repository's git hooks (pnpm install does this too).
hooks:
    git config core.hooksPath .githooks
