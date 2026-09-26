import { expect, it } from 'vitest';
import { render } from 'svelte/server';
import Chessground from '../../src/lib/Chessground.svelte';

it('server-renders without window, document or creating an API', () => {
	expect(typeof window).toBe('undefined');
	const result = render(Chessground, { props: { fen: 'start', id: 'ssr-board', 'aria-label': 'Position' } });
	expect(result.body).toContain('id="ssr-board"');
	expect(result.body).toContain('aria-label="Position"');
	expect(result.body).toContain('cg-wrap');
	expect(result.body).not.toContain('<cg-board');
});
