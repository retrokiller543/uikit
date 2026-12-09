<script lang="ts">
	import Spinner from './Spinner.svelte';

	let label = $state<string>();
</script>

<Spinner {label} class="custom-spinner" data-process="import" />
<button type="button" onclick={() => (label = 'Importing transactions')}>Add status</button>
<button type="button" onclick={() => (label = '')}>Add empty status</button>
