<script lang="ts">
	import { Moves } from '../../test/app-shell-shell.js';
	import type { AppShellController } from './types.js';

	type Props = { oncontroller: (controller: AppShellController<typeof Moves.definition>) => void };

	let { oncontroller }: Props = $props();

	const controller = Moves.use();

	// svelte-ignore state_referenced_locally
	oncontroller(controller);
</script>
