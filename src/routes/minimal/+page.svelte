<script lang="ts">
	import { Chessground } from '../../lib/index.js';
	import type { Key } from 'chessground/types';

	let fen = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

	function handleMove(from: Key, to: Key) {
		console.log('Move:', from, 'to', to);
	}
</script>

<div class="container">
    <Chessground {fen} onMove={handleMove} />
</div>

<style>
	.container {
		width: min(100%, 512px);
	}
</style>
