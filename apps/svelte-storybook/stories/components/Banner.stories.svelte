<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';
	import { Banner } from '@tosic/uikit-svelte/banner';

	const { Story } = defineMeta({
		title: 'Components/Banner',
		component: Banner,
		tags: ['autodocs']
	});
</script>

<Story name="Titled" asChild>
	<Banner variant="info" title="Scheduled maintenance">
		<p>Imports are paused on Sunday between 02:00 and 03:00.</p>
	</Banner>
</Story>

<Story name="Announced with actions" asChild>
	<Banner
		variant="warning"
		announcement="polite"
		headingLevel={3}
		title="Bank connection needs attention"
	>
		{#snippet icon()}
			<svg aria-hidden="true" viewBox="0 0 20 20" width="20" height="20">
				<path
					d="M10 3l8 14H2z M10 8v4 M10 14v1"
					fill="none"
					stroke="currentColor"
					stroke-width="1.5"
				/>
			</svg>
		{/snippet}
		<p>Reconnect the account to continue importing transactions.</p>
		{#snippet actions()}
			<button type="button">Reconnect</button>
			<a href="#help">Learn more</a>
		{/snippet}
	</Banner>
</Story>

<Story name="Assertive" asChild>
	<Banner variant="danger" announcement="assertive">
		{#snippet title()}Payment <em>failed</em>{/snippet}
		<p>The card was declined. Update the payment method to keep the plan active.</p>
	</Banner>
</Story>
