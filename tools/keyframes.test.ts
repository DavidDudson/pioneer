import { describe, expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';

import { MOTION_KEYFRAMES, MotionToken } from '../libs/frontier/src/styles/motion-keyframes.ts';
import { keyframeNames, keyframeProblems, keyframeTable } from './keyframes.ts';

const REGISTRY = { 'fr-a': { token: MotionToken.Emphasis, use: 'a' } };

describe('keyframeNames', () => {
  test('finds nested and top-level keyframes once each', () => {
    const css = '@theme{@keyframes fr-a{50%{opacity:0}}}@keyframes fr-b{to{opacity:1}}@keyframes fr-a{to{opacity:1}}';

    expect(keyframeNames(css)).toStrictEqual(['fr-a', 'fr-b']);
  });

  test('ignores a keyframe named in a comment', () => {
    expect(keyframeNames('/* was @keyframes fr-old */ @keyframes fr-a{to{opacity:1}}')).toStrictEqual(['fr-a']);
  });
});

describe('keyframeProblems', () => {
  test('passes when the CSS and the registry agree', () => {
    expect(keyframeProblems(['fr-a'], REGISTRY)).toStrictEqual([]);
  });

  test('flags a keyframe with no entry', () => {
    expect(keyframeProblems(['fr-a', 'fr-new'], REGISTRY)).toStrictEqual([
      '@keyframes fr-new has no motion token; add it to libs/frontier/src/styles/motion-keyframes.ts',
    ]);
  });

  test('flags an entry whose keyframe is gone', () => {
    expect(keyframeProblems([], REGISTRY)).toStrictEqual([
      'motion-keyframes.ts lists fr-a, but no @keyframes fr-a is in the CSS',
    ]);
  });
});

describe('keyframeTable', () => {
  test('lists each keyframe with its token', () => {
    expect(keyframeTable(REGISTRY, ['fr-a'])).toStrictEqual(['fr-a → emphasis']);
  });

  test('marks a keyframe the build left out', () => {
    expect(keyframeTable(REGISTRY, [])).toStrictEqual(['fr-a → emphasis (not in this build)']);
  });
});

describe('frontier.css', () => {
  test('every @keyframes has a motion token entry', () => {
    const css = readFileSync('libs/frontier/src/styles/frontier.css', 'utf8');

    expect(keyframeProblems(keyframeNames(css), MOTION_KEYFRAMES)).toStrictEqual([]);
  });
});
