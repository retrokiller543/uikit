<script lang="ts">
	import Meter from './Meter.svelte';
</script>

<span id="storage-label">Storage used</span>
<Meter
	aria-labelledby="storage-label"
	value={68}
	min={0}
	max={100}
	low={25}
	high={80}
	optimum={50}
	class="custom-meter"
	data-testid="storage"
/>
