import type { VisionType } from './colour-separability.ts';

/** Published colour-science constants used by ./token-contrast.ts and ./colour-separability.ts. */

/** OKLab (a, b) to LMS, per cone; lightness adds to each. Björn Ottosson's matrix, as in CSS Color 4. */
export const OKLAB_TO_LMS = [
  [0.3963377774, 0.2158037573],
  [-0.1055613458, -0.0638541728],
  [-0.0894841775, -1.291485548],
] as const;

/** Cubed LMS to linear-light sRGB (red, green, blue rows). */
export const LMS_TO_LINEAR_SRGB = [
  [4.0767416621, -3.3077115913, 0.2309699292],
  [-1.2684380046, 2.6097574011, -0.3413193965],
  [-0.0041960863, -0.7034186147, 1.707614701],
] as const;

/** WCAG 2 relative luminance weights for linear red, green and blue. */
export const LUMINANCE_WEIGHTS = [0.2126, 0.7152, 0.0722] as const;

/** WCAG 2's allowance for viewing flare, added to both luminances. */
export const FLARE = 0.05;

/**
 * APCA-W3 0.0.98G-4g (Myndex), the contrast model WCAG 3 drafts. Lc is a perceptual lightness contrast, 0 to about
 * 108, signed by polarity: positive for dark text on a light background, negative for light on dark.
 */
export const APCA = {
  /** Luminance weights for the encoded channels, raised to `gamma` (a plain power, not the sRGB curve). */
  weights: [0.2126729, 0.7151522, 0.072175],
  gamma: 2.4,
  /** Exponents: normal polarity background and text, reverse polarity text and background. */
  normalBackground: 0.56,
  normalText: 0.57,
  reverseText: 0.62,
  reverseBackground: 0.65,
  /** Luminance below the threshold is lifted, so near-black pairs do not read as more contrast than they have. */
  blackThreshold: 0.022,
  /** APCA publishes 1.414, which is the square root of 2 to its precision. */
  blackClamp: Math.SQRT2,
  scale: 1.14,
  offset: 0.027,
  /** Below this SAPC the pair is read as no contrast; luminances closer than `minimumDelta` are the same colour. */
  lowClip: 0.1,
  minimumDelta: 0.0005,
  /** The sRGB transfer function's own constants, to encode linear light before the APCA power. */
  srgbKnee: 0.0031308,
  srgbLinearSlope: 12.92,
  srgbScale: 1.055,
  srgbExponent: 1 / 2.4,
  srgbOffset: 0.055,
} as const;

/** `100%` chroma in `oklch()` (CSS Color 4). */
export const OKLCH_FULL_CHROMA = 0.4;

/** OKLab's LMS nonlinearity is a cube root, so going back to LMS cubes. */
export const CUBE = 3;

export type Matrix = readonly [
  readonly [number, number, number],
  readonly [number, number, number],
  readonly [number, number, number],
];

/** Machado 2009 matrices at severity 1.0, applied to linear-light sRGB. */
export const SIMULATION: Readonly<Record<Exclude<VisionType, 'normal'>, Matrix>> = {
  protanopia: [
    [0.152286, 1.052583, -0.204868],
    [0.114503, 0.786281, 0.099216],
    [-0.003882, -0.048116, 1.051998],
  ],
  deuteranopia: [
    [0.367322, 0.860646, -0.227968],
    [0.280085, 0.672501, 0.047413],
    [-0.01182, 0.04294, 0.968881],
  ],
  tritanopia: [
    [1.255528, -0.076749, -0.178779],
    [-0.078411, 0.930809, 0.147602],
    [0.004733, 0.691367, 0.3039],
  ],
};

/** Linear sRGB to LMS, then OKLab from the cube-rooted LMS (Björn Ottosson). */
export const LINEAR_SRGB_TO_LMS: Matrix = [
  [0.4122214708, 0.5363325363, 0.0514459929],
  [0.2119034982, 0.6806995451, 0.1073969566],
  [0.0883024619, 0.2817188376, 0.6299787005],
];

export const LMS_TO_OKLAB: Matrix = [
  [0.2104542553, 0.793617785, -0.0040720468],
  [1.9779984951, -2.428592205, 0.4505937099],
  [0.0259040371, 0.7827717662, -0.808675766],
];
