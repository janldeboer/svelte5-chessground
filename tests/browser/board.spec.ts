import { test, expect, type Page } from '@playwright/test';

test.beforeEach(async ({ page }) => {
	page.on('pageerror', error => { throw error; });
	await page.goto('/');
	await expect(page.locator('cg-board')).toBeVisible();
});

test('fits both dimensions when contain is requested', async ({ page }) => {
	await page.locator('#host').evaluate(el => { el.style.height = '160px'; });
	await page.evaluate(() => window.harness.setProps({ fit: 'contain' }));
	await expectSquare(page, 160);
	await page.locator('#host').evaluate(el => { el.style.width = '120px'; el.style.height = '300px'; });
	await expectSquare(page, 120);
});

for (const display of ['flex', 'grid']) {
	test(`resizes in ${display} beside a tall sibling`, async ({ page }) => {
		await page.locator('#layout').evaluate((el, display) => {
			el.style.cssText = `display:${display};width:360px;gap:20px;grid-template-columns:minmax(0,1fr) 100px`;
			(el.querySelector('#host') as HTMLElement).style.cssText = 'width:auto;min-width:0;flex:1';
			(el.querySelector('aside') as HTMLElement).style.cssText = 'display:block;width:100px;height:600px;flex:none';
		}, display);
		await expectSquare(page, 240);
		await page.locator('#layout').evaluate(el => { el.style.width = '260px'; });
		await expectSquare(page, 140);
	});
}

test('recovers after display:none and tracks fractional container resizes', async ({ page }) => {
	await page.locator('#host').evaluate(el => { el.style.display = 'none'; });
	await expect(page.locator('cg-board')).toBeHidden();
	await page.locator('#host').evaluate(el => { el.style.width = '317.5px'; el.style.display = 'block'; });
	await expectSquare(page, 318);
	await expect.poll(() => page.evaluate(() => {
		const board = document.querySelector('cg-board')!.getBoundingClientRect();
		return window.harness.api!.getKeyAtDomPos([board.x + board.width / 16, board.y + board.height / 16]);
	})).toBe('a8');
});

test('accepts host attributes without overwriting Chessground classes', async ({ page }) => {
	await page.evaluate(() => window.harness.setProps({ id: 'custom', class: 'first', style: 'width: 144px', 'aria-label': 'Game position' }));
	await expectSquare(page, 144);
	await expect(page.locator('#custom')).toHaveAttribute('aria-label', 'Game position');
	await page.evaluate(() => window.harness.setProps({ class: 'second', orientation: 'black' }));
	await expect(page.locator('#custom')).toHaveClass(/second/);
	await expect(page.locator('.cg-wrap')).toHaveClass(/orientation-black/);
	await expect(page.locator('.cg-wrap')).toHaveClass(/manipulable/);
	await expect(page.locator('#custom')).not.toHaveAttribute('orientation');
});

async function squarePoint(page: Page, key: string) {
	const box = (await page.locator('cg-board').boundingBox())!;
	const white = await page.evaluate(() => window.harness.api!.state.orientation === 'white');
	const file = key.charCodeAt(0) - 97;
	const rank = Number(key[1]) - 1;
	return { x: box.x + ((white ? file : 7 - file) + 0.5) * box.width / 8,
		y: box.y + ((white ? 7 - rank : rank) + 0.5) * box.height / 8 };
}

async function clickSquare(page: Page, key: string, touch: boolean) {
	const { x, y } = await squarePoint(page, key);
	if (touch) await page.touchscreen.tap(x, y);
	else await page.mouse.click(x, y);
}

test('restores interaction after view-only mode and respects legal destinations', async ({ page, isMobile }) => {
	await page.evaluate(() => window.harness.setProps({ viewOnly: true }));
	await page.evaluate(() => window.harness.setProps({ viewOnly: false, movableFree: false, movableColor: 'white', movableDests: new Map([['e2', ['e4']]]) }));
	await clickSquare(page, 'e2', isMobile);
	await clickSquare(page, 'e5', isMobile);
	expect(await page.evaluate(() => window.harness.api!.state.pieces.has('e2'))).toBe(true);
	await clickSquare(page, 'e2', isMobile);
	await clickSquare(page, 'e4', isMobile);
	await expect.poll(() => page.evaluate(() => window.harness.api!.getFen())).toContain('4P3');
	await page.evaluate(() => window.harness.setProps({ viewOnly: true, movableFree: true, movableColor: 'both' }));
	await clickSquare(page, 'd2', isMobile);
	await clickSquare(page, 'd4', isMobile);
	expect(await page.evaluate(() => window.harness.api!.state.pieces.has('d2'))).toBe(true);
});

test('drags a piece accurately after resizing and flipping', async ({ page, isMobile }) => {
	test.skip(isMobile, 'Touch movement is covered by the tap test.');
	await page.locator('#host').evaluate(el => { el.style.width = '280px'; });
	await page.evaluate(() => window.harness.setProps({ orientation: 'black' }));
	await expectSquare(page, 280);
	const from = await squarePoint(page, 'e2');
	const to = await squarePoint(page, 'e4');
	await page.mouse.move(from.x, from.y);
	await page.mouse.down();
	await page.mouse.move(to.x, to.y, { steps: 12 });
	await page.mouse.up();
	await expect.poll(() => page.evaluate(() => window.harness.api!.state.pieces.get('e4')?.role)).toBe('pawn');
});

test('updates ghost, coordinate placement and drawing DOM in both directions', async ({ page }) => {
	await page.evaluate(() => window.harness.setProps({ draggableShowGhost: false, coordinatesOnSquares: true, drawableVisible: false }));
	await expect(page.locator('piece.ghost')).toHaveCount(0);
	await expect(page.locator('coords.squares')).toHaveCount(8);
	await expect(page.locator('.cg-shapes')).toHaveCount(0);
	await page.evaluate(async () => {
		await window.harness.removeProp('draggableShowGhost');
		await window.harness.removeProp('coordinatesOnSquares');
		await window.harness.removeProp('drawableVisible');
	});
	await expect(page.locator('piece.ghost')).toHaveCount(1);
	await expect(page.locator('coords')).toHaveCount(2);
	await expect(page.locator('.cg-shapes')).toHaveCount(1);
});

test('clears highlights, selection, movement and drawings', async ({ page }) => {
	await page.evaluate(() => window.harness.setProps({ check: 'white', lastMove: ['e2', 'e4'], selected: 'e2', movableColor: 'white', drawableShapes: [{ orig: 'e4', brush: 'green' }] }));
	await expect(page.locator('square.last-move')).toHaveCount(2);
	await expect(page.locator('square.check')).toHaveCount(1);
	await expect(page.locator('.cg-shapes circle')).toHaveCount(1);
	await page.evaluate(() => window.harness.setProps({ check: undefined, lastMove: undefined, selected: undefined, movableColor: undefined, drawableShapes: [] }));
	await expect(page.locator('square.last-move, square.check, square.selected')).toHaveCount(0);
	await expect(page.locator('.cg-shapes circle')).toHaveCount(0);
	expect(await page.evaluate(() => window.harness.api!.state.movable.color)).toBeUndefined();
});

test('keeps manual drawings when unrelated options change', async ({ page }) => {
	await page.evaluate(async () => {
		await window.harness.setProps({ fen: 'start' });
		window.harness.api!.setShapes([{ orig: 'e4', brush: 'green' }]);
		await window.harness.setProps({ highlightLastMove: false, coordinates: false });
	});
	await expect(page.locator('.cg-shapes circle')).toHaveCount(1);
});

test('repeated mount/unmount does not duplicate move callbacks', async ({ page, isMobile }) => {
	await page.evaluate(async () => {
		await window.harness.callback('first');
		for (let i = 0; i < 10; i++) { await window.harness.mount(false); await window.harness.mount(true); }
	});
	await expect(page.locator('cg-board')).toHaveCount(1);
	await clickSquare(page, 'e2', isMobile);
	await clickSquare(page, 'e4', isMobile);
	await expect.poll(() => page.evaluate(() => window.harness.moves)).toEqual(['first']);
	expect(await page.evaluate(() => window.harness.retired.every(api => api.state.dom.destroyed))).toBe(true);
});

test('releases document/window listeners across view-only changes and unmounts', async ({ page }) => {
	await page.addInitScript(() => {
		const added = EventTarget.prototype.addEventListener;
		const removed = EventTarget.prototype.removeEventListener;
		const listeners = new Map<string, Set<EventListenerOrEventListenerObject>>();
		function bucket(target: EventTarget, type: string, options?: boolean | AddEventListenerOptions) {
			if (target !== document && target !== window) return;
			if (!['touchmove', 'mousemove', 'touchend', 'mouseup', 'scroll', 'resize'].includes(type)) return;
			const capture = typeof options === 'boolean' ? options : options?.capture ?? false;
			const key = `${target === window ? 'window' : 'document'}:${type}:${capture}`;
			if (!listeners.has(key)) listeners.set(key, new Set());
			return listeners.get(key);
		}
		EventTarget.prototype.addEventListener = function (type, callback, options) {
			if (callback) bucket(this, type, options)?.add(callback);
			return added.call(this, type, callback, options);
		};
		EventTarget.prototype.removeEventListener = function (type, callback, options) {
			if (callback) bucket(this, type, options)?.delete(callback);
			return removed.call(this, type, callback, options);
		};
		window.listenerCount = () => [...listeners.values()].reduce((n, set) => n + set.size, 0);
	});
	await page.reload();
	await expect(page.locator('cg-board')).toBeVisible();
	const interactive = await page.evaluate(() => window.listenerCount!());
	await page.evaluate(() => window.harness.setProps({ viewOnly: true }));
	const viewOnly = await page.evaluate(() => window.listenerCount!());
	expect(interactive - viewOnly).toBe(6);
	await page.evaluate(() => window.harness.setProps({ viewOnly: false }));
	expect(await page.evaluate(() => window.listenerCount!())).toBe(interactive);
	await page.evaluate(() => window.harness.mount(false));
	expect(await page.evaluate(() => window.listenerCount!())).toBe(viewOnly);
});

async function expectSquare(page: Page, side: number) {
	await expect.poll(async () => {
		const box = await page.locator('.cg-wrap').boundingBox();
		return box && [Math.round(box.width), Math.round(box.height)];
	}).toEqual([side, side]);
	// Chessground resizes cg-board from its own ResizeObserver, a frame after the wrapper.
	await expect.poll(async () => {
		const board = await page.locator('cg-board').boundingBox();
		return !!board && board.width > side - 8 && board.width <= side + 1 && Math.abs(board.width - board.height) < 1;
	}).toBe(true);
}

test('fits containers smaller than 200px', async ({ page }) => {
	await page.locator('#host').evaluate(el => { el.style.width = '120px'; });
	await expectSquare(page, 120);
});

test('keeps coordinate labels in their squares on small boards in both orientations', async ({ page }) => {
	await page.locator('#host').evaluate(el => { el.style.width = '120px'; });
	await expectSquare(page, 120);
	for (const orientation of ['white', 'black'] as const) {
		await page.evaluate(orientation => window.harness.setProps({ orientation }), orientation);
		const labels = await page.locator('coords coord').evaluateAll(coords => coords.map(coord => {
			const range = document.createRange();
			range.selectNodeContents(coord);
			const rect = range.getBoundingClientRect();
			return { text: coord.textContent!, x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
		}));
		for (const label of labels) {
			const key = await page.evaluate(({ x, y }) => window.harness.api!.getKeyAtDomPos([x, y]), label);
			expect(key, `Coordinate ${label.text} must be inside its file/rank`).toContain(label.text.toLowerCase());
		}
	}
});

test('stays square in a short container', async ({ page }) => {
	await page.locator('#host').evaluate(el => { el.style.height = '160px'; });
	await expectSquare(page, 400);
});

test('updates display options after mount', async ({ page }) => {
	await page.evaluate(() => window.harness.setProps({ coordinates: false, drawableVisible: false }));
	await expect(page.locator('coords')).toHaveCount(0);
	await expect(page.locator('.cg-shapes')).toHaveCount(0);
});

test('replaces and removes callbacks', async ({ page }) => {
	await page.evaluate(async () => { await window.harness.callback('first'); window.harness.api!.move('e2', 'e4'); });
	await expect.poll(() => page.evaluate(() => window.harness.moves)).toEqual(['first']);
	await page.evaluate(async () => { await window.harness.callback('second'); window.harness.api!.move('e7', 'e5'); });
	await expect.poll(() => page.evaluate(() => window.harness.moves)).toEqual(['first', 'second']);
	await page.evaluate(async () => { await window.harness.callback(); window.harness.api!.move('d2', 'd4'); });
	await expect.poll(() => page.evaluate(() => window.harness.api!.getFen())).toContain('3PP3');
	expect(await page.evaluate(() => window.harness.api!.state.events.move)).toBeUndefined();
});

test('does not replay an unchanged FEN on unrelated updates', async ({ page }) => {
	await page.evaluate(() => window.harness.setProps({ fen: 'start' }));
	await page.evaluate(() => window.harness.api!.move('e2', 'e4'));
	await page.evaluate(() => window.harness.setProps({ orientation: 'black' }));
	expect(await page.evaluate(() => window.harness.api!.getFen())).toContain('4P3');
});

test('destroys its instance and clears the API binding', async ({ page }) => {
	await page.evaluate(() => window.harness.mount(false));
	expect(await page.evaluate(() => window.harness.retired[0].state.dom.destroyed)).toBe(true);
	expect(await page.evaluate(() => window.harness.api === undefined)).toBe(true);
	await page.evaluate(() => window.harness.mount(true));
	await expect(page.locator('cg-board piece')).toHaveCount(32);
});
