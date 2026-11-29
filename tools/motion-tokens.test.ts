import { describe, expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';

import { ANIMATIONS, MOTION_ROLES, motionTokenProblem, TRANSITIONS } from './motion-tokens.ts';

const FRONTIER_CSS = readFileSync('libs/frontier/src/styles/frontier.css', 'utf8');

function declared(pattern: RegExp): Array<string> {
  return [...FRONTIER_CSS.matchAll(pattern)].map((match) => match.groups?.['name'] ?? '').toSorted();
}

describe('motionTokenProblem', () => {
  test.each([
    'duration-150',
    'duration-fast',
    'ease-in-out',
    'ease-linear',
    'animate-spin',
    'animate-bounce',
    'transition',
    'transition-all',
    'transition-shadow',
  ])('flags %s', (utility) => {
    expect(motionTokenProblem(utility, utility)?.messageId).toBe('motion');
  });

  test.each([
    'duration-enter',
    'duration-exit',
    'duration-move',
    'duration-emphasis',
    'ease-enter',
    'ease-emphasis',
    'animate-pop',
    'animate-rune-pulse',
    'animate-flash-shake',
    'animate-none',
    'transition-fade',
    'transition-fade-width',
    'transition-dock',
    'transition-colors',
    'transition-none',
    'p-md',
    'bg-surface-base',
    'easement-md',
  ])('allows %s', (utility) => {
    expect(motionTokenProblem(utility, utility)).toBeUndefined();
  });

  test('names the offending token, variants included', () => {
    expect(motionTokenProblem('animate-spin', 'motion-safe:animate-spin')?.variant).toBe('motion-safe:animate-spin');
  });
});

describe('the allowed names match frontier.css', () => {
  test('--animate-* tokens', () => {
    expect([...ANIMATIONS].filter((name) => name !== 'none').toSorted()).toStrictEqual(
      declared(/^\s*--animate-(?<name>[\w-]+):/gmu),
    );
  });

  test('duration and ease roles', () => {
    expect([...MOTION_ROLES].toSorted()).toStrictEqual(declared(/^\s*--ease-(?<name>[\w-]+):\s*var/gmu));
    expect([...MOTION_ROLES].toSorted()).toStrictEqual(declared(/^\s*--transition-duration-(?<name>[\w-]+):\s*var/gmu));
  });

  test('frontier transition utilities', () => {
    const utilities = declared(/^@utility transition-(?<name>[\w-]+)/gmu);

    const builtIns = new Set(['colors', 'opacity', 'transform', 'none']);

    expect([...TRANSITIONS].filter((name) => !builtIns.has(name)).toSorted()).toStrictEqual(utilities);
  });
});
