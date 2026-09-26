<script lang="ts">
	import { tick } from 'svelte';
	import { Chessground, type Api } from 'svelte5-chessground';
	import type { ChessgroundProps } from '../../src/lib/chessground-props';

	let props = $state<ChessgroundProps>({ animationEnabled: false });
	let api = $state.raw<Api>();
	let mounted = $state(true);
	const retired: Api[] = [];
	const moves: string[] = [];
	const firstMove = () => moves.push('first');
	const secondMove = () => moves.push('second');

	window.harness = {
		get api() { return api; },
		retired,
		moves,
		async setProps(patch) { props = { ...props, ...patch }; await tick(); },
		async removeProp(key) { delete props[key]; await tick(); },
		async callback(which) { props.onMove = which === 'first' ? firstMove : which === 'second' ? secondMove : undefined; await tick(); },
		async mount(value) { if (!value && api) retired.push(api); mounted = value; await tick(); }
	};
</script>

<div id="layout">
	<div id="host">
		{#if mounted}<Chessground {...props} bind:api />{/if}
	</div>
	<aside>Sibling content</aside>
</div>

<style>
	:global(body) { margin: 0; }
	#host { width: 400px; }
	aside { display: none; }
</style>
