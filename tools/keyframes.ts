import type { MotionKeyframe } from '../libs/frontier/src/styles/motion-keyframes.ts';

const KEYFRAMES_AT_RULE = /@keyframes\s+(?<name>[\w-]+)/gu;

/** The distinct `@keyframes` names in a stylesheet, in order of appearance. */
export function keyframeNames(css: string): ReadonlyArray<string> {
  return [...new Set([...css.matchAll(KEYFRAMES_AT_RULE)].map((match) => match.groups?.['name'] ?? ''))];
}

/** Keyframes the CSS declares that the registry lacks. The built CSS only holds the keyframes its animations use, so it is checked with this alone. */
export function unlistedKeyframes(
  names: ReadonlyArray<string>,
  registry: Readonly<Record<string, MotionKeyframe>>,
): ReadonlyArray<string> {
  const listed = new Set(Object.keys(registry));

  return names.flatMap((name) =>
    listed.has(name)
      ? []
      : [`@keyframes ${name} has no motion token; add it to libs/frontier/src/styles/motion-keyframes.ts`],
  );
}

/** Unlisted keyframes, and registry entries the source CSS no longer declares. */
export function keyframeProblems(
  names: ReadonlyArray<string>,
  registry: Readonly<Record<string, MotionKeyframe>>,
): ReadonlyArray<string> {
  const declared = new Set(names);

  return [
    ...unlistedKeyframes(names, registry),
    ...Object.keys(registry).flatMap((name) =>
      declared.has(name) ? [] : [`motion-keyframes.ts lists ${name}, but no @keyframes ${name} is in the CSS`],
    ),
  ];
}

/** One `name → token` line per keyframe, for the check's output. */
export function keyframeTable(registry: Readonly<Record<string, MotionKeyframe>>): ReadonlyArray<string> {
  return Object.entries(registry).map(([name, keyframe]) => `${name} → ${keyframe.token}`);
}
