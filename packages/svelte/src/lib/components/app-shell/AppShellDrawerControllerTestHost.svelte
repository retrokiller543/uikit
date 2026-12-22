<script lang="ts">
	import { Drawers } from '../../test/app-shell-shell.js';

	const shell = Drawers.use();
</script>

<button onclick={() => shell.open('nav')}>Open navigation</button>
