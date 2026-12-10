<!--
	@component
	The top of a page: a native `<header>` with an optional breadcrumb trail, eyebrow, the title,
	a description, metadata and page-level actions. Every part is a snippet, and only `title` is
	required. Render the heading inside `title` yourself, so the level fits the page outline; the
	header owns no route or action behaviour.

	The document order is breadcrumbs, eyebrow, title, description, metadata, then actions, so
	reading and tabbing reach the title before the controls. A theme decides where they sit.

	The component ships no look. A theme styles `[data-ui-page-header]` and its parts:
	`-breadcrumbs`, `-main` (the title block and actions, side by side), `-copy` (the title block),
	`-eyebrow`, `-title`, `-description`, `-metadata` and `-actions`.

	@example
	```svelte
	<PageHeader>
		{#snippet eyebrow()}Banking{/snippet}
		{#snippet title()}<h1>Checking account</h1>{/snippet}
		{#snippet description()}Everyday spending.{/snippet}
		{#snippet actions()}<button type="button">Export</button>{/snippet}
	</PageHeader>
	```
-->
<script lang="ts">
	import type { PageHeaderProps } from './types.js';

	let { breadcrumbs, eyebrow, title, description, metadata, actions, ...rest }: PageHeaderProps =
		$props();
</script>

<header {...rest} data-ui-page-header>
	{#if breadcrumbs}
		<div data-ui-page-header-breadcrumbs>{@render breadcrumbs()}</div>
	{/if}
	<div data-ui-page-header-main>
		<div data-ui-page-header-copy>
			{#if eyebrow}<div data-ui-page-header-eyebrow>{@render eyebrow()}</div>{/if}
			<div data-ui-page-header-title>{@render title()}</div>
			{#if description}<div data-ui-page-header-description>{@render description()}</div>{/if}
			{#if metadata}<div data-ui-page-header-metadata>{@render metadata()}</div>{/if}
		</div>
		{#if actions}<div data-ui-page-header-actions>{@render actions()}</div>{/if}
	</div>
</header>
