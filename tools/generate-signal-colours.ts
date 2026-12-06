/** Writes libs/frontier/src/styles/signal.color.css from src/tokens/signal-hues.json (`bun run tokens`). */
import { ColorMode } from '../libs/frontier/src/lib/theme/theme.ts';
import { renderSignalCss, SignalHues, solveMode } from './signal-colours.ts';
import { readSurfaces } from './signal-surfaces.ts';

const SOURCE = 'libs/frontier/src/tokens/signal-hues.json';
const OUTPUT = 'libs/frontier/src/styles/signal.color.css';

const hues = SignalHues.parse(await Bun.file(SOURCE).json());

const dark = solveMode(hues, { mode: ColorMode.Dark, surfaces: readSurfaces(ColorMode.Dark) });
const light = solveMode(hues, { mode: ColorMode.Light, surfaces: readSurfaces(ColorMode.Light) });

await Bun.write(OUTPUT, renderSignalCss(dark, light));
