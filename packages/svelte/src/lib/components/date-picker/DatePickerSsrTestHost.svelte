<script lang="ts">
	import DatePicker from './DatePicker.svelte';
</script>

<DatePicker
	id="closing-date"
	name="closingDate"
	defaultValue="2024-02-29"
	min="2024-01-01"
	max="2024-12-31"
	required
/>
