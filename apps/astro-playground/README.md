# astro-playground

An Astro site using every component of `@tosic/uikit-astro`: one page per component, named after its
import path, and `index.astro` with all of them.

`pnpm test` builds the site and checks that every component has a page, that a page carries the
styles of the components on it and of no others, and that building again gives the same HTML.
