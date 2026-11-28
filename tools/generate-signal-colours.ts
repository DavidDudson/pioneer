/** Writes libs/frontier/src/styles/signal.color.css from src/tokens/signal-hues.json (`bun run tokens`). */
import { renderSignalCss, SignalHues, SignalMode, solveMode } from './signal-colours.ts';
import { readSurfaces } from './signal-surfaces.ts';

const SOURCE = 'libs/frontier/src/tokens/signal-hues.json';
const OUTPUT = 'libs/frontier/src/styles/signal.color.css';

const hues = SignalHues.parse(await Bun.file(SOURCE).json());

const dark = solveMode(hues, { mode: SignalMode.Dark, surfaces: readSurfaces(SignalMode.Dark) });
const light = solveMode(hues, { mode: SignalMode.Light, surfaces: readSurfaces(SignalMode.Light) });

await Bun.write(OUTPUT, renderSignalCss(dark, light));
