import type { HTMLAttributes } from 'svelte/elements';
import type { Api } from 'chessground/api';
import type { Config } from 'chessground/config';

/** Props for the Chessground Svelte component */
export interface ChessgroundProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
	// Core configuration
	fen?: Config['fen']; // Chess position in Forsyth notation
	orientation?: Config['orientation']; // Board orientation: 'white' | 'black'
	turnColor?: Config['turnColor']; // Turn to play: 'white' | 'black'
	check?: Config['check']; // True for current color, false to unset, or specific color
	lastMove?: Config['lastMove']; // Squares part of the last move, e.g., ["c3", "c4"]
	selected?: Config['selected']; // Square currently selected, e.g., "a1"
	coordinates?: Config['coordinates']; // Include coords attributes
	coordinatesOnSquares?: Config['coordinatesOnSquares']; // Include coords attributes on every square
	autoCastle?: Config['autoCastle']; // Immediately complete the castle by moving the rook after king move
	viewOnly?: Config['viewOnly']; // Don't bind events: the user will never be able to move pieces around
	disableContextMenu?: Config['disableContextMenu']; // Disable the context menu on the board
	addPieceZIndex?: Config['addPieceZIndex']; // Adds z-index values to pieces (for 3D)
	addDimensionsCssVarsTo?: Config['addDimensionsCssVarsTo']; // Add ---cg-width and ---cg-height CSS vars containing the board's dimensions to this element
	blockTouchScroll?: Config['blockTouchScroll']; // Block scrolling via touch dragging on the board, e.g., for coordinate training
	trustAllEvents?: Config['trustAllEvents']; // Disable checking for human only input (e.isTrusted)
	
	// Highlight options
	highlightLastMove?: NonNullable<Config['highlight']>['lastMove']; // Add last-move class to squares
	highlightCheck?: NonNullable<Config['highlight']>['check']; // Add check class to squares
	highlightCustom?: NonNullable<Config['highlight']>['custom']; // Add custom classes to custom squares
	
	// Animation options
	animationEnabled?: NonNullable<Config['animation']>['enabled']; // Enable animations
	animationDuration?: NonNullable<Config['animation']>['duration']; // Animation duration in milliseconds
	
	// Movable options
	movableFree?: NonNullable<Config['movable']>['free']; // All moves are valid - board editor mode
	movableColor?: NonNullable<Config['movable']>['color']; // Color that can move: 'white' | 'black' | 'both' | undefined
	movableDests?: NonNullable<Config['movable']>['dests']; // Valid moves: {"a2": ["a3", "a4"], "b1": ["a3", "c3"]}
	movableShowDests?: NonNullable<Config['movable']>['showDests']; // Whether to add the move-dest class on squares
	movableRookCastle?: NonNullable<Config['movable']>['rookCastle']; // Castle by moving the king to the rook
	
	// Premovable options
	premovableEnabled?: NonNullable<Config['premovable']>['enabled']; // Allow premoves for color that cannot move
	premovableShowDests?: NonNullable<Config['premovable']>['showDests']; // Whether to add the premove-dest class on squares
	premovableCastle?: NonNullable<Config['premovable']>['castle']; // Whether to allow king castle premoves
	premovableDests?: NonNullable<Config['premovable']>['dests']; // Premove destinations for the current selection
	premovableCustomDests?: NonNullable<Config['premovable']>['customDests']; // Use custom valid premoves: {"a2": ["a3", "a4"], "b1": ["a3", "c3"]}
	
	// Predroppable options
	predroppableEnabled?: NonNullable<Config['predroppable']>['enabled']; // Allow predrops for color that cannot move
	
	// Draggable options
	draggableEnabled?: NonNullable<Config['draggable']>['enabled']; // Allow moves & premoves to use drag'n drop
	draggableDistance?: NonNullable<Config['draggable']>['distance']; // Minimum distance to initiate a drag; in pixels
	draggableAutoDistance?: NonNullable<Config['draggable']>['autoDistance']; // Lets chessground set distance to zero when user drags pieces
	draggableShowGhost?: NonNullable<Config['draggable']>['showGhost']; // Show ghost of piece being dragged
	draggableDeleteOnDropOff?: NonNullable<Config['draggable']>['deleteOnDropOff']; // Delete a piece when it is dropped off the board
	
	// Selectable options
	selectableEnabled?: NonNullable<Config['selectable']>['enabled']; // Disable to enforce dragging over click-click move
	
	// Drawable options
	drawableEnabled?: NonNullable<Config['drawable']>['enabled']; // Can draw shapes
	drawableVisible?: NonNullable<Config['drawable']>['visible']; // Can view shapes
	drawableDefaultSnapToValidMove?: NonNullable<Config['drawable']>['defaultSnapToValidMove']; // Default snap to valid move behavior
	drawableEraseOnMovablePieceClick?: NonNullable<Config['drawable']>['eraseOnClick']; // Clicking on a movable piece will clear the drawing
	drawableShapes?: NonNullable<Config['drawable']>['shapes']; // User-drawn shapes
	drawableAutoShapes?: NonNullable<Config['drawable']>['autoShapes']; // Computer-drawn shapes
	drawableBrushes?: NonNullable<Config['drawable']>['brushes']; // Custom brushes for drawing
	
	// Event callbacks
	onChange?: NonNullable<Config['events']>['change']; // Called after the situation changes on the board
	onMove?: NonNullable<Config['events']>['move']; // Called after a piece has been moved
	onDropNewPiece?: NonNullable<Config['events']>['dropNewPiece']; // Called after a new piece is dropped on the board
	onSelect?: NonNullable<Config['events']>['select']; // Called when a square is selected
	onInsert?: NonNullable<Config['events']>['insert']; // Called when the board DOM has been (re)inserted
	onMoveAfter?: NonNullable<NonNullable<Config['movable']>['events']>['after']; // Called after the move has been played
	onAfterNewPiece?: NonNullable<NonNullable<Config['movable']>['events']>['afterNewPiece']; // Called after a new piece is dropped on the board (from movable events)
	onPremoveSet?: NonNullable<NonNullable<Config['premovable']>['events']>['set']; // Called after the premove has been set
	onPremoveUnset?: NonNullable<NonNullable<Config['premovable']>['events']>['unset']; // Called after the premove has been unset
	onPredropSet?: NonNullable<NonNullable<Config['predroppable']>['events']>['set']; // Called after the predrop has been set
	onPredropUnset?: NonNullable<NonNullable<Config['predroppable']>['events']>['unset']; // Called after the predrop has been unset
	onDrawableChange?: NonNullable<Config['drawable']>['onChange']; // Called after drawable shapes change
	
	/** Width-based square by default; contain requires a parent with a definite height. */
	fit?: 'width' | 'contain';
	class?: string;
	api?: Api; // Bindable reference to the Chessground API instance
}
