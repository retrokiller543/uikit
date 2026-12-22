<script lang="ts">
	import { Shell } from '../../test/app-shell-shell.js';

	const shell = Shell.use();
</script>

<output data-testid="controller">{shell.mode} {shell.isOpen('sidebar') ? 'open' : 'closed'}</output>
<button onclick={() => shell.open('sidebar')}>Open sidebar</button>
<button onclick={() => shell.close('sidebar')}>Close sidebar</button>
<button onclick={() => shell.toggle('sidebar')}>Toggle sidebar</button>
