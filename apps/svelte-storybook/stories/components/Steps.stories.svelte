<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';
	import { Steps } from '@tosic/uikit-svelte/steps';

	const { Story } = defineMeta({
		title: 'Components/Steps',
		component: Steps,
		tags: ['autodocs']
	});
</script>

<script lang="ts">
	const order = [
		{ id: 'placed', label: 'Placed', description: 'Mon 8 Dec', status: 'complete' },
		{ id: 'packed', label: 'Packed', description: 'Today', status: 'current' },
		{ id: 'shipped', label: 'Shipped', status: 'upcoming' },
		{ id: 'delivered', label: 'Delivered', status: 'upcoming' }
	] as const;
	const statuses = [
		{ id: 'complete', label: 'Account', status: 'complete' },
		{ id: 'invalid', label: 'Payment', status: 'invalid' },
		{ id: 'current', label: 'Address', status: 'current' },
		{ id: 'blocked', label: 'Verification', status: 'blocked' },
		{ id: 'optional', label: 'Newsletter', status: 'optional' },
		{ id: 'upcoming', label: 'Review', status: 'upcoming' }
	] as const;
	const sections = [
		{ id: 'profile', label: 'Profile', status: 'complete', selectable: true },
		{ id: 'billing', label: 'Billing', status: 'complete', selectable: true },
		{ id: 'review', label: 'Review', status: 'current' }
	] as const;
	const eta = [
		{ id: 'packed', label: 'Packed', status: 'complete', eta: '09:12' },
		{ id: 'transit', label: 'In transit', status: 'current', eta: '14:30' },
		{ id: 'arrived', label: 'Arrived', status: 'upcoming', eta: '18:00' }
	] as const;
	let selected = $state('none');
</script>

<Story name="Default" asChild>
	<div class="frame">
		<Steps aria-label="Order progress" steps={order} />
	</div>
</Story>

<Story name="Every status, vertical" asChild>
	<Steps aria-label="Sign-up progress" steps={statuses} orientation="vertical" />
</Story>

<Story name="Selectable steps" asChild>
	<div class="frame">
		<Steps aria-label="Checkout" steps={sections} onselect={(id) => (selected = id)} />
		<p>selected: {selected}</p>
	</div>
</Story>

<Story name="Step snippet, localized" asChild>
	<div class="frame">
		<Steps
			aria-label="Leveransstatus"
			steps={eta}
			statusLabels={{
				complete: 'Klar',
				current: 'Pågår',
				upcoming: 'Kommande',
				blocked: 'Blockerad',
				invalid: 'Ogiltig',
				optional: 'Valfri'
			}}
		>
			{#snippet step(entry, { number, count })}
				<strong>{entry.label}</strong>
				<small>{entry.eta} · {number}/{count}</small>
			{/snippet}
		</Steps>
	</div>
</Story>

<style>
	.frame {
		width: min(640px, 90vw);
	}

	p {
		margin: var(--space-3) 0 0;
	}
</style>
