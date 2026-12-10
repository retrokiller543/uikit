<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';
	import { Field } from '@tosic/uikit-svelte/field';
	import { DatePicker, localDateAdapter } from '@tosic/uikit-svelte/date-picker';

	const { Story } = defineMeta({
		title: 'Components/DatePicker',
		component: DatePicker,
		tags: ['autodocs']
	});
</script>

<script lang="ts">
	let booking = $state<string>();
	let legacy = $state<Date>();
</script>

<Story name="Bound ISO value" asChild>
	<div class="column">
		<DatePicker
			aria-label="Booking date"
			name="bookingDate"
			min="2026-01-01"
			max="2026-12-31"
			bind:value={booking}
		/>
		<output>{booking ?? 'No date picked'}</output>
	</div>
</Story>

<Story name="In a Field" asChild>
	<div class="column">
		<Field required>
			{#snippet label()}Due date{/snippet}
			{#snippet description()}Payments are booked on this day.{/snippet}
			{#snippet control(props)}
				<DatePicker {...props} name="dueDate" />
			{/snippet}
		</Field>
	</div>
</Story>

<Story name="Date adapter" asChild>
	<div class="column">
		<DatePicker aria-label="Settlement date" adapter={localDateAdapter} bind:value={legacy} />
		<output>{legacy?.toDateString() ?? 'No date picked'}</output>
	</div>
</Story>

<Story name="Read only and disabled" asChild>
	<div class="column">
		<DatePicker aria-label="Read only" defaultValue="2026-08-31" readonly />
		<DatePicker aria-label="Disabled" defaultValue="2026-08-31" disabled />
	</div>
</Story>

<style>
	.column {
		display: grid;
		gap: var(--space-3);
		width: 20rem;
	}
</style>
