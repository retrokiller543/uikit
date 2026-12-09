<script lang="ts">
	import ProgressBar from './ProgressBar.svelte';

	let value = $state<number>();
</script>

<span id="upload-progress-label">Statement upload</span>
<ProgressBar
	aria-labelledby="upload-progress-label"
	{value}
	max={10}
	class="custom-progress"
	data-testid="progress"
/>
<button type="button" onclick={() => (value = 4)}>Report progress</button>
<button type="button" onclick={() => (value = undefined)}>Reset progress</button>
