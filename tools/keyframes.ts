import type { MotionKeyframes } from '../libs/frontier/src/styles/motion-keyframes.ts';

const COMMENT = /\/\*[\s\S]*?\*\//gu;
const KEYFRAMES_AT_RULE = /@keyframes\s+(?<name>[\w-]+)/gu;

/** The distinct `@keyframes` names in a stylesheet, in order of appearance. Comments are ignored. */
export function keyframeNames(css: string): ReadonlyArray<string> {
  const code = css.replaceAll(COMMENT, '');

  return [...new Set([...code.matchAll(KEYFRAMES_AT_RULE)].map((match) => match.groups?.['name'] ?? ''))];
}

/** Keyframes the CSS declares that the registry lacks. The built CSS only holds the keyframes its animations use, so it is checked with this alone. */
export function unlistedKeyframes(names: ReadonlyArray<string>, registry: MotionKeyframes): ReadonlyArray<string> {
  const listed = new Set(Object.keys(registry));

  return names.flatMap((name) =>
    listed.has(name)
      ? []
      : [`@keyframes ${name} has no motion token; add it to libs/frontier/src/styles/motion-keyframes.ts`],
  );
}

/** Unlisted keyframes, and registry entries the source CSS no longer declares. */
export function keyframeProblems(names: ReadonlyArray<string>, registry: MotionKeyframes): ReadonlyArray<string> {
  const declared = new Set(names);

  return [
    ...unlistedKeyframes(names, registry),
    ...Object.keys(registry).flatMap((name) =>
      declared.has(name) ? [] : [`motion-keyframes.ts lists ${name}, but no @keyframes ${name} is in the CSS`],
    ),
  ];
}

/** One `name → token` line per registered keyframe, marking those the built CSS left out because nothing uses them. */
export function keyframeTable(registry: MotionKeyframes, built: ReadonlyArray<string>): ReadonlyArray<string> {
  const inBuild = new Set(built);

  return Object.entries(registry).map(
    ([name, keyframe]) => `${name} → ${keyframe.token}${inBuild.has(name) ? '' : ' (not in this build)'}`,
  );
}
