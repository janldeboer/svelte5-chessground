import type { Config } from 'chessground/config';
import type { ChessgroundProps } from './chessground-props.js';

/** The public flat props mapped to the installed Chessground 9 API. */
export function buildConfig(props: ChessgroundProps): Config {
	const config: Config = defined({
		fen: props.fen,
		orientation: props.orientation,
		turnColor: props.turnColor,
		check: props.check,
		lastMove: props.lastMove,
		selected: props.selected,
		coordinates: props.coordinates,
		coordinatesOnSquares: props.coordinatesOnSquares,
		autoCastle: props.autoCastle,
		viewOnly: props.viewOnly,
		disableContextMenu: props.disableContextMenu,
		addPieceZIndex: props.addPieceZIndex,
		addDimensionsCssVarsTo: props.addDimensionsCssVarsTo,
		blockTouchScroll: props.blockTouchScroll,
		trustAllEvents: props.trustAllEvents,
		highlight: defined({
			lastMove: props.highlightLastMove,
			check: props.highlightCheck,
			custom: props.highlightCustom,
		}),
		animation: defined({
			enabled: props.animationEnabled,
			duration: props.animationDuration,
		}),
		movable: defined({
			free: props.movableFree,
			color: props.movableColor,
			dests: props.movableDests,
			showDests: props.movableShowDests,
			rookCastle: props.movableRookCastle,
			events: defined({
				after: props.onMoveAfter,
				afterNewPiece: props.onAfterNewPiece,
			}),
		}),
		premovable: defined({
			enabled: props.premovableEnabled,
			showDests: props.premovableShowDests,
			castle: props.premovableCastle,
			dests: props.premovableDests,
			customDests: props.premovableCustomDests,
			events: defined({
				set: props.onPremoveSet,
				unset: props.onPremoveUnset,
			}),
		}),
		predroppable: defined({
			enabled: props.predroppableEnabled,
			events: defined({
				set: props.onPredropSet,
				unset: props.onPredropUnset,
			}),
		}),
		draggable: defined({
			enabled: props.draggableEnabled,
			distance: props.draggableDistance,
			autoDistance: props.draggableAutoDistance,
			showGhost: props.draggableShowGhost,
			deleteOnDropOff: props.draggableDeleteOnDropOff,
		}),
		selectable: defined({
			enabled: props.selectableEnabled,
		}),
		drawable: defined({
			enabled: props.drawableEnabled,
			visible: props.drawableVisible,
			defaultSnapToValidMove: props.drawableDefaultSnapToValidMove,
			eraseOnClick: props.drawableEraseOnMovablePieceClick,
			shapes: props.drawableShapes,
			autoShapes: props.drawableAutoShapes,
			brushes: props.drawableBrushes,
			onChange: props.onDrawableChange,
		}),
		events: defined({
			change: props.onChange,
			move: props.onMove,
			dropNewPiece: props.onDropNewPiece,
			select: props.onSelect,
			insert: props.onInsert,
		}),
	});
	// In Chessground, explicitly undefined color disables movement; omission uses 'both'.
	if ('movableColor' in props) config.movable!.color = props.movableColor;
	return config;
}

function defined<T extends object>(value: T): T {
	return Object.fromEntries(Object.entries(value).filter(([, v]) => v !== undefined)) as T;
}
