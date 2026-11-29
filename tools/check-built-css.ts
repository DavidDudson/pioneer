/**
 * Fails if the built web stylesheet was not processed by Tailwind: raw
 * directives must be gone and known frontier utilities must exist. Guards
 * against a missing/broken PostCSS setup, which otherwise ships unstyled UI
 * with a green build.
 */
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

import { MOTION_KEYFRAMES } from '../libs/frontier/src/styles/motion-keyframes.ts';
import { keyframeNames, keyframeTable, unlistedKeyframes } from './keyframes.ts';

const OUTPUT = 'dist/apps/web/browser';

// Container query utilities prove frontier's `@sm`/`@md`/`@lg` sizes exist.
const REQUIRED_UTILITIES = [
  '.gap-md{',
  '.bg-surface-raised{',
  '.text-heading{',
  String.raw`@container (width >= 40rem){.\@md\:`,
  String.raw`@container (width >= 56rem){.\@lg\:`,
];

// The splatter mask is bundled and its url rewritten (and hashed in production) to the media folder; left as the source path it would 404 and fill the avatar solid red.
const SPLATTER_MASK = /mask:\s*url\(["']?(?:\.\/)?media\/blood-splatter[\w.-]*\.webp/u;
const FORBIDDEN_DIRECTIVES = ['@theme', '@source', '@utility'];

// Frontier has no viewport breakpoints; only media queries for preferences and input remain.
const VIEWPORT_QUERY = /@media\s*\((?:min-|max-)?width/u;

// Frontier is sharp and flat; the only radius and shadow allowed are the base layer's resets and the roll toast's corners (ADR-0074), which `@theme inline` writes as its value, 1rem.
const ROUNDED = /radius:(?!0[;}]|1rem[;}]|var\(--radius-toast\)[;}])/u;
const SHADOW = /(?:box|text)-shadow:(?!none[;}])|drop-shadow\(/u;

const stylesheet = readdirSync(OUTPUT).find((file) => file.startsWith('styles') && file.endsWith('.css'));

if (stylesheet === undefined) {
  throw new Error(`No styles*.css in ${OUTPUT}; build the web app first`);
}

const css = readFileSync(path.join(OUTPUT, stylesheet), 'utf8');

const problems = [
  ...FORBIDDEN_DIRECTIVES.values()
    .filter((directive) => css.includes(directive))
    .map((directive) => `raw ${directive} left in output`),
  ...REQUIRED_UTILITIES.values()
    .filter((utility) => !css.includes(utility))
    .map((utility) => `missing utility ${utility}`),
  ...(SPLATTER_MASK.test(css) ? [] : ['splatter mask url not rewritten to the bundled media file']),
  ...(VIEWPORT_QUERY.test(css) ? ['viewport width media query in output; use container queries'] : []),
  ...(ROUNDED.test(css) ? ['rounded corners in output; frontier is sharp'] : []),
  ...(SHADOW.test(css) ? ['shadow in output; frontier is flat'] : []),
  ...unlistedKeyframes(keyframeNames(css), MOTION_KEYFRAMES),
];

if (problems.length > 0) {
  throw new Error(`Built CSS is wrong:\n- ${problems.join('\n- ')}`);
}

const builtKeyframes = new Set(keyframeNames(css));

const builtTable = keyframeTable(
  Object.fromEntries(Object.entries(MOTION_KEYFRAMES).filter(([name]) => builtKeyframes.has(name))),
);

process.stdout.write(`Keyframes in the built CSS and their motion token:\n- ${builtTable.join('\n- ')}\n`);
