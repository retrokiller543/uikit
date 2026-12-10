<script lang="ts">
	import Combobox from './Combobox.svelte';

	const options = [
		{ value: 'sek', label: 'Swedish krona' },
		{ value: 'eur', label: 'Euro' }
	];
</script>

<Combobox id="outside" name="currency" form="outside-form" editable {options} />
<form id="outside-form" onsubmit={(event) => event.preventDefault()}>
	<button type="submit">Submit</button>
</form>
