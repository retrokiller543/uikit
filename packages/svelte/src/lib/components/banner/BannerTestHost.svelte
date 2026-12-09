<script lang="ts">
	import type { Attachment } from 'svelte/attachments';
	import Banner from './Banner.svelte';
	import type { BannerAnnouncement, BannerVariant } from './types.js';

	type Props = {
		variant?: BannerVariant;
		announcement?: BannerAnnouncement;
		withIcon?: boolean;
		withActions?: boolean;
		heading?: string;
		headingLevel?: 2 | 3 | 4 | 5 | 6;
		onattach?: (element: HTMLDivElement) => void;
	};

	let {
		variant,
		announcement,
		withIcon = true,
		withActions = true,
		heading = 'Bank connection needs attention',
		headingLevel,
		onattach
	}: Props = $props();

	const capture: Attachment<HTMLDivElement> = (element) => {
		element.dataset.attached = '';
		onattach?.(element);
	};
</script>

{#snippet iconSnippet()}<svg aria-hidden="true" viewBox="0 0 20 20">
		<path d="M10 2v10" />
	</svg>{/snippet}
{#snippet actionsSnippet()}
	<button type="button">Reconnect</button>
	<a href="/help">Learn more</a>
{/snippet}

<Banner
	{variant}
	{announcement}
	icon={withIcon ? iconSnippet : undefined}
	actions={withActions ? actionsSnippet : undefined}
	title={heading}
	{headingLevel}
	id="connection-banner"
	class="consumer-banner"
	{@attach capture}
>
	<p>Reconnect the account to continue importing transactions.</p>
</Banner>
