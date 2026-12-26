<script lang="ts">
	import { Chessground } from '../../lib/index.js';
	let width = $state(480);
	let height = $state(240);
	let fit = $state<'width' | 'contain'>('contain');
	let visible = $state(true);
</script>

<svelte:head><title>Chessground sizing examples</title></svelte:head>

<main>
	<h1>Responsive, square chessboards</h1>
	<p>Width sets the default square size. Use <code>fit="contain"</code> when both parent dimensions are constrained.</p>
	<nav><a href="/">Interactive demo</a> · <a href="/minimal">Minimal example</a></nav>

	<section>
		<h2>Resizable container</h2>
		<div class="controls">
			<label>Width: {width}px <input type="range" min="80" max="640" bind:value={width} /></label>
			<label>Height: {height}px <input type="range" min="80" max="560" bind:value={height} /></label>
			<label>Fit <select bind:value={fit}><option value="width">Width</option><option value="contain">Contain</option></select></label>
			<label><input type="checkbox" bind:checked={visible} /> Visible</label>
		</div>
		<p>In width mode the square may extend below a short container. Contain mode fits inside it. The outline marks the parent.</p>
		<div class="resizable" style:width="min(100%, {width}px)" style:height="{height}px">
			<div class="visibility" style:display={visible ? 'block' : 'none'}>
				<Chessground {fit} aria-label="Resizable chessboard" />
			</div>
		</div>
	</section>

	<section>
		<h2>Small board</h2>
		<div class="small"><Chessground viewOnly aria-label="Small chessboard" /></div>
	</section>

	<section>
		<h2>Flexible board beside content</h2>
		<div class="columns">
			<div class="board-column"><Chessground aria-label="Flexible chessboard" /></div>
			<aside>The board stays square even if this panel is taller. Resize the browser to try the narrow layout.</aside>
		</div>
	</section>
</main>

<style>
	main { max-width: 960px; margin: 0 auto; padding: 24px; }
	h1 { line-height: 1.2; }
	section { margin: 32px 0; padding: 20px; background: white; border: 1px solid #ddd; border-radius: 8px; }
	.controls { display: flex; flex-wrap: wrap; gap: 16px; }
	label { display: flex; align-items: center; gap: 8px; }
	.resizable { outline: 2px dashed #667eea; background: #f0f2fa; margin: 24px 0; }
	.visibility { width: 100%; height: 100%; }
	.small { width: 120px; }
	.columns { display: flex; gap: 24px; }
	.board-column { flex: 1; min-width: 0; }
	aside { flex: 1; min-width: 0; min-height: 320px; padding: 16px; background: #f0f2fa; }
	@media (max-width: 600px) { .columns { flex-direction: column; } }
</style>
