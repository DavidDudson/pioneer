import type { TargetConfiguration } from '@nx/devkit';

/** The project that owns the committed content: the only one the content tools are attached to. */
export const CONTENT_PROJECT_ROOT = 'content/packs';

/** Every library source: the tools reach interop, rules, character and shared through the path aliases, specs and stories aside. */
const LIBRARY_SOURCES = [
  '{workspaceRoot}/libs/**/*',
  '!{workspaceRoot}/libs/**/*.{spec,test}.ts',
  '!{workspaceRoot}/libs/**/*.stories.ts',
];

/** The content a tool reads: pins, committed packs, AoN listings and enrichment. */
const CONTENT_FILES = ['{workspaceRoot}/content/**/*'];

const TOOL_SOURCES = ['{workspaceRoot}/tools/content-import/**/*', '!{workspaceRoot}/tools/**/*.test.ts'];

/**
 * Read-only tools only, so a repeat run is a cache hit. The dry run is deterministic because the Foundry download is
 * pinned by SHA-256 in `content/import/<pack>.json`; `--pack` and `--book` are part of the cache key. Write forms
 * (no `outputs`) and `aon-*` (live pages) stay out.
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
