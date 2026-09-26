import { describe, expect, it, vi } from 'vitest';
import { configure } from 'chessground/config';
import { defaults } from 'chessground/state';
import { buildConfig } from '../../src/lib/config-builder';
import { buildUpdateConfig, copyConfig } from '../../src/lib/config-update';

// Upstream defaults only checks whether touch events exist; no DOM mock is needed.
vi.stubGlobal('window', {});

describe('configuration contract with Chessground 9.2.1', () => {
	it('distinguishes omitted movement color from explicitly disabled movement', () => {
		const state = defaults();
		const omitted = buildConfig({});
		const disabled = buildConfig({ movableColor: undefined });
		configure(state, disabled);
		expect(state.movable.color).toBeUndefined();
		configure(state, buildUpdateConfig(omitted, disabled, defaults()));
		expect(state.movable.color).toBe('both');
		configure(state, buildUpdateConfig(disabled, omitted, defaults()));
		expect(state.movable.color).toBeUndefined();
	});

	it('restores animations after a zero duration and retains controlled shapes with a new FEN', () => {
		const shapes = [{ orig: 'e4' as const, brush: 'green' }];
		const before = buildConfig({ animationDuration: 0, fen: 'start', drawableShapes: shapes });
		const after = buildConfig({ animationDuration: 200, fen: '8/8/8/8/8/8/8/8', drawableShapes: shapes });
		const state = defaults();
		configure(state, copyConfig(before));
		expect(state.animation.enabled).toBe(false);
		configure(state, buildUpdateConfig(after, before, defaults()));
		expect(state.animation.enabled).toBe(true);
		expect(state.drawable.shapes).toEqual(shapes);
	});
	it('preserves upstream defaults when no options are supplied', () => {
		const state = defaults();
		configure(state, buildConfig({}));
		expect(state.coordinates).toBe(true);
		expect(state.movable.color).toBe('both');
		expect(state.animation).toEqual({ enabled: true, duration: 200 });
		expect(state.drawable.brushes.green.color).toBe('#15781B');
	});

	it('forwards false and zero values across every option group', () => {
		const props = {
			coordinates: false, autoCastle: false, highlightLastMove: false, highlightCheck: false,
			animationEnabled: false, animationDuration: 0, movableFree: false, movableShowDests: false,
			movableRookCastle: false, premovableEnabled: false, premovableShowDests: false,
			premovableCastle: false, predroppableEnabled: false, draggableEnabled: false,
			draggableDistance: 0, draggableAutoDistance: false, draggableShowGhost: false,
			draggableDeleteOnDropOff: false, selectableEnabled: false, drawableEnabled: false,
			drawableVisible: false, drawableDefaultSnapToValidMove: false, drawableEraseOnMovablePieceClick: false
		};
		const state = defaults();
		configure(state, buildConfig(props));
		expect(state).toMatchObject({
			coordinates: false, autoCastle: false, highlight: { lastMove: false, check: false },
			animation: { enabled: false, duration: 0 },
			movable: { free: false, showDests: false, rookCastle: false },
			premovable: { enabled: false, showDests: false, castle: false }, predroppable: { enabled: false },
			draggable: { enabled: false, distance: 0, autoDistance: false, showGhost: false, deleteOnDropOff: false },
			selectable: { enabled: false },
			drawable: { enabled: false, visible: false, defaultSnapToValidMove: false, eraseOnClick: false }
		});
	});

	it('maps and removes all callback families', () => {
		const callback = vi.fn();
		const before = buildConfig({
			onChange: callback, onMove: callback, onDropNewPiece: callback, onSelect: callback, onInsert: callback,
			onMoveAfter: callback, onAfterNewPiece: callback, onPremoveSet: callback, onPremoveUnset: callback,
			onPredropSet: callback, onPredropUnset: callback, onDrawableChange: callback
		});
		const state = defaults();
		configure(state, before);
		expect(state.events).toEqual({ change: callback, move: callback, dropNewPiece: callback, select: callback, insert: callback });
		expect(state.movable.events).toEqual({ after: callback, afterNewPiece: callback });
		expect(state.premovable.events).toEqual({ set: callback, unset: callback });
		expect(state.predroppable.events).toEqual({ set: callback, unset: callback });
		expect(state.drawable.onChange).toBe(callback);
		configure(state, buildUpdateConfig(buildConfig({}), before, defaults()));
		for (const group of [state.events, state.movable.events, state.premovable.events, state.predroppable.events]) {
			expect(Object.values(group).every(value => value === undefined)).toBe(true);
		}
		expect(state.drawable.onChange).toBeUndefined();
	});

	it('does not resend unchanged FEN, shapes or destinations', () => {
		const before = buildConfig({ fen: 'start', orientation: 'white', drawableShapes: [{ orig: 'e4', brush: 'green' }], movableDests: new Map([['e2', ['e4']]]) });
		const after = { ...copyConfig(before), orientation: 'black' as const };
		expect(buildUpdateConfig(after, before, defaults())).toEqual({ orientation: 'black' });
	});

	it('resets omitted switches and clears optional state', () => {
		const before = buildConfig({ coordinates: false, selected: 'e2', lastMove: ['e2', 'e4'], movableDests: new Map([['e2', ['e4']]]) });
		const state = defaults();
		configure(state, before);
		configure(state, buildUpdateConfig(buildConfig({}), before, defaults()));
		expect(state.coordinates).toBe(true);
		expect(state.selected).toBeUndefined();
		expect(state.lastMove).toBeUndefined();
		expect(state.movable.dests).toBeUndefined();
	});

	it('copies mutable values before upstream configuration and detects in-place edits', () => {
		const dests = new Map([['e1' as const, ['a1', 'c1', 'g1', 'h1'] as ('a1' | 'c1' | 'g1' | 'h1')[]]]);
		const props = { movableDests: dests, movableColor: 'white' as const, movableRookCastle: false };
		const before = copyConfig(buildConfig(props));
		configure(defaults(), copyConfig(before));
		expect(dests.get('e1')).toEqual(['a1', 'c1', 'g1', 'h1']);
		dests.set('e1', ['c1']);
		const update = buildUpdateConfig(copyConfig(buildConfig(props)), before, defaults());
		expect(update.movable?.dests?.get('e1')).toEqual(['c1']);
	});

	it('never forwards host attributes as configuration', () => {
		const config = buildConfig({ id: 'board', class: 'custom', style: 'width: 150px', fit: 'contain', 'aria-label': 'Chessboard' });
		expect(config).not.toHaveProperty('id');
		expect(config).not.toHaveProperty('class');
		expect(config).not.toHaveProperty('fit');
	});
});
