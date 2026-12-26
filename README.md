# svelte5-chessground

A Svelte 5 wrapper for the [Chessground](https://github.com/lichess-org/chessground) chessboard library, using Chessground 9.2.1.

## Installation

```bash
npm install svelte5-chessground
```

## Usage

```svelte
<script lang="ts">
    import { Chessground, type Api, type Key } from 'svelte5-chessground';
    import 'svelte5-chessground/style.css';

    let api = $state.raw<Api>();
    let orientation = $state<'white' | 'black'>('white');

    function handleMove(from: Key, to: Key) {
        console.log(from, to, api?.getFen());
    }
</script>

<div class="board-container">
    <Chessground bind:api {orientation} onMove={handleMove} />
</div>

<style>
    .board-container { width: min(100%, 512px); }
</style>
```

Import `style.css` once in your application, or provide Chessground's base CSS and your own board/piece theme. Chessground supplies interaction and rendering; use a chess rules library for legal destinations, turn handling, promotion, and game status.

## Sizing

The default `fit="width"` renders a square as wide as its parent. There is no 200px minimum. The parent needs an available width; its height can be automatic. In flex/grid layouts, allow the board's column to shrink (`min-width: 0`).

If both parent dimensions are fixed, use `fit="contain"` to fit the square inside both:

```svelte
<div style="width: 100%; height: 240px">
    <Chessground fit="contain" />
</div>
```

Contain mode requires a definite parent height and a browser supporting CSS size containers/container units. Width mode intentionally may exceed a shorter parent rather than distort the board. Apply `class`, `style`, IDs and ARIA attributes to the component's outer `.chessground` element; the inner `.cg-wrap` belongs to Chessground. Set the container size instead of overriding the inner board's width and height independently.

Chessground rounds the rendered playing area down to a multiple of eight device pixels. A few pixels of unused space at fractional sizes are therefore expected. Hidden boards resize when shown again.

Run the demo at `/dynamic-sizing` for resizable, small and flex examples.

## Props and updates

The typed interface is [ChessgroundProps](src/lib/chessground-props.ts), also exported from the package. Options are individual flat props; a combined `config` prop is not supported. Historical consumer/source notes are in [the local comparison](../COMPARISON.md).

| Props | Purpose |
| --- | --- |
| `fen`, `orientation`, `turnColor`, `check`, `lastMove`, `selected` | Position and board state |
| `coordinates`, `coordinatesOnSquares`, `viewOnly` | Display and interaction |
| `movableFree`, `movableColor`, `movableDests`, `movableShowDests` | Legal movement/editor configuration |
| `highlight*`, `animation*`, `premovable*`, `predroppable*`, `draggable*`, `selectable*`, `drawable*` | Corresponding Chessground options |
| `onMove`, `onMoveAfter`, `onChange`, `onSelect`, other `on*` props | Chessground callbacks, replaceable/removable at runtime |
| `api` | Bindable API instance; cleared on unmount |
| `fit` | `'width'` (default) or `'contain'` |
| `class`, `style`, other HTML attributes | Outer container attributes (`class` is a string) |

All supported configuration props update after mount. Only changed values are sent, so changing orientation or a callback does not reset an unchanged FEN, undo moves, or erase manual drawings. Removing a switch restores its upstream default; removing optional selection/highlight/callback values clears them. `movableColor={undefined}` explicitly disables movement, while omitting the prop uses Chessground's default `'both'`. Empty arrays/Maps clear shapes/destinations. Replace a plain `Map` to make its changes reactive, or use Svelte's reactive Map.

`fen` is an input. Moves are reported through callbacks; the wrapper does not generate or write back a full game FEN. `api.getFen()` returns only piece placement. Keep the complete game state in your rules library. The `api` binding is an output reference; keep it in `$state.raw` and call its methods rather than replacing it.

`drawableEraseOnMovablePieceClick` maps to Chessground 9's `drawable.eraseOnClick`. The formerly advertised `touchIgnoreRadius`, `premovableUnrestrictedPremoves` and `premovableAdditionalPremoveRequirements` options are not available in the installed Chessground version and have been removed from the type interface.

The component is safe to server-render: Chessground is instantiated only on mount. Structural option changes rebuild its DOM/event bindings while retaining the API instance. As with Chessground's own orientation changes, changing structure during an active drag is not a supported interaction.

## Development and verification

Use Node 22.17+ (or another Node version supported by Vite).

```bash
npm ci
npx playwright install chromium firefox webkit
npm run verify
```

- `npm run check`: Svelte/TypeScript, including demos and tests.
- `npm run test:unit`: configuration behavior against real Chessground and server rendering.
- `npm run test:browser`: builds the library, then tests its package exports in Chromium, Firefox, desktop WebKit and mobile WebKit emulation.
- `npm run build`: demo production build, declaration generation and publint.
- `npm run test:package`: verifies the npm archive's entry points, CSS, types and exclusions after building.
- `npm test`: unit and browser suites; `npm run test:watch`: unit watch mode.

CI runs the full verification. Tag publishing depends on passing verification and installs from the lockfile with `npm ci`.

See [REVIEW.md](REVIEW.md) for the reproduced defects, validation results and upstream limitations. This repository review does not publish a new npm release.

## License

Chessground is distributed under the **GPL-3.0 license** (or any later version,
at your option).
When you use Chessground for your website, your combined work may be
distributed only under the GPL. **You must release your source code** to the
users of your website.

Please read more about GPL for JavaScript on [greendrake.info](https://greendrake.info/publications/js-gpl).

## Credits

- [chessground](https://github.com/lichess-org/chessground) - The underlying chess board library by Lichess
