# astro-playground

An Astro site using every component of `@tosic/uikit-astro`: one page per component, named after its
import path, and `index.astro` with all of them. `form.astro` holds every form control in one GET form.
`sample.astro` shows the playground's own `Sample`,
a component with a stylesheet and a script, inside the content of a Badge.

`pnpm test` builds the site and checks that every component has a page, that a page carries the
styles its components import and no others, that a component keeps its styles and script inside
another one, and that building again gives the same HTML. Behaviour that needs a browser is tested
on the built pages in Chromium: `test/browser.ts` opens them.
