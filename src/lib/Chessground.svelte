<script lang="ts">
	import { onMount, untrack } from 'svelte';
	import { Chessground as createChessground } from 'chessground';
	import { defaults } from 'chessground/state';
	import type { ChessgroundProps } from './chessground-props.js';
	import { buildConfig } from './config-builder.js';
	import { buildUpdateConfig, copyConfig } from './config-update.js';

	let { fen = $bindable(), api = $bindable(), fit = 'width', class: className, style, ...props }: ChessgroundProps = $props();
	let boardElement: HTMLDivElement;

	// Native HTML attributes/events are lowercase; exclude the lowercase board options.
	const attributes = $derived(Object.fromEntries(Object.entries(props).filter(([key]) =>
		key === key.toLowerCase() && !['orientation', 'check', 'coordinates', 'selected'].includes(key)
	)));

	onMount(() => {
		const initialDefaults = copyConfig(defaults());
		let previous = copyConfig(buildConfig({ fen, ...props }));
		const instance = createChessground(boardElement, copyConfig(previous));
		api = instance;

		$effect(() => {
			const next = copyConfig(buildConfig({ fen, ...props }));
			const updates = buildUpdateConfig(next, previous, initialDefaults);
			previous = next;
			if (!Object.keys(updates).length) return;
			untrack(() => {
				instance.set(updates);
				// These options affect DOM or event bindings, beyond api.set's redraw.
				if ('viewOnly' in updates) {
					instance.state.dom.unbind?.();
					instance.state.dom.unbind = undefined;
				}
				if (['viewOnly', 'coordinates', 'coordinatesOnSquares', 'disableContextMenu', 'addPieceZIndex', 'addDimensionsCssVarsTo'].some(key => key in updates)
					|| updates.drawable?.visible !== undefined || updates.drawable?.enabled !== undefined
					|| updates.draggable?.enabled !== undefined || updates.draggable?.showGhost !== undefined) {
					instance.redrawAll();
				}
			});
		});

		return () => {
			instance.destroy();
			if (api === instance) api = undefined;
		};
	});
</script>

<div {...attributes} class="chessground {className ?? ''}" class:contain={fit === 'contain'} {style}>
	<div bind:this={boardElement} class="cg-wrap"></div>
</div>

<style>
	.chessground {
		width: 100%;
		min-width: 0;
		min-height: 0;
		align-self: start;
	}
	.cg-wrap {
		width: 100%;
		height: auto;
		aspect-ratio: 1;
		margin: 0 auto;
	}
	.contain {
		height: 100%;
		container-type: size;
	}
	.contain > .cg-wrap {
		width: min(100cqw, 100cqh);
	}
</style>
