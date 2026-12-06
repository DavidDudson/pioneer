import type { TargetConfiguration } from '@nx/devkit';

/** The project that owns the committed content: the only one the content tools are attached to. */
export const CONTENT_PROJECT_ROOT = 'content/packs';

/** What the tools read through the interop and rules libraries, without their specs and stories. */
const LIBRARY_SOURCES = [
  '{workspaceRoot}/libs/interop/**/*',
  '{workspaceRoot}/libs/rules/**/*',
  '!{workspaceRoot}/libs/**/*.{spec,test}.ts',
  '!{workspaceRoot}/libs/**/*.stories.ts',
];

/** The content a tool reads: pins, committed packs, AoN listings and enrichment. */
const CONTENT_FILES = ['{workspaceRoot}/content/**/*'];

const TOOL_SOURCES = ['{workspaceRoot}/tools/content-import/**/*', '!{workspaceRoot}/tools/**/*.test.ts'];

/**
 * The content tools whose run only reads: Nx caches them and replays their terminal output, so a repeat run is a hit.
 *
 * - `content-import-dry-run`: `--dry-run` reports what an import would take. The Foundry release it downloads is checked
 *   against the SHA-256 in `content/import/<pack>.json`, so the pin file (under `content/`) fixes its bytes. Name the
 *   run with `--pack` and `--book`; they are part of the cache key.
 * - `content-coverage`: the coverage report over the committed packs.
 *
 * Not here: the write forms (a hit would skip the write, and they need `outputs` first) and `aon-*`, which fetch live pages.
 */
const CONTENT_TOOLS = {
  'content-import-dry-run': {
    cache: true,
    inputs: [...TOOL_SOURCES, ...LIBRARY_SOURCES, ...CONTENT_FILES, 'sharedGlobals'],
    command: 'bun tools/content-import/main.ts --dry-run',
  },
  'content-coverage': {
    cache: true,
    inputs: [
      '{workspaceRoot}/tools/content-coverage.ts',
      ...TOOL_SOURCES,
      ...LIBRARY_SOURCES,
      ...CONTENT_FILES,
      'sharedGlobals',
    ],
    command: 'bun tools/content-coverage.ts',
  },
} satisfies Record<string, TargetConfiguration>;

export function inferContentTools(): typeof CONTENT_TOOLS {
  return CONTENT_TOOLS;
}
