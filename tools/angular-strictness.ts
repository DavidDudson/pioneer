/**
 * Every Angular project keeps strict template checking: a project with a `@Component` or `@Directive` sets
 * `angularCompilerOptions`, and no option is weaker than the base set below. Without the block, `bun check` would
 * check the project and skip its templates.
 */
import * as z from 'zod';

/** The strict options every Angular project sets to `true`. */
export const STRICT_FLAGS = [
  'strictTemplates',
  'strictInjectionParameters',
  'strictInputAccessModifiers',
  'strictStandalone',
  'typeCheckHostBindings',
] as const;

/** The default category for extended diagnostics. Per-diagnostic `checks` overrides are not validated. */
export const REQUIRED_DIAGNOSTIC_CATEGORY = 'error';

/** The only tsconfig fields the check reads. */
const DIAGNOSTICS = z.looseObject({ defaultCategory: z.unknown().optional() });

const COMPILER_OPTIONS = z.looseObject({ extendedDiagnostics: DIAGNOSTICS.optional() });

export const TSCONFIG = z.object({ angularCompilerOptions: COMPILER_OPTIONS.optional() });

/** A project, as far as the check reads it. */
export interface AngularProject {
  /** The project's folder, relative to the workspace root. */
  readonly root: string;
  readonly tsconfig: z.infer<typeof TSCONFIG>;
  /** Whether a file in the project declares a `@Component` or `@Directive`. */
  readonly hasComponents: boolean;
}

/** A decorator starts its own line (the formatter puts it there), so a comment or string that mentions one does not match. */
const DECORATOR = /^[ \t]*@(?:Component|Directive)\s*\(/mu;

/** Whether source text declares a `@Component` or `@Directive`. */
export function declaresComponent(source: string): boolean {
  return DECORATOR.test(source);
}

/** Whether the project is checked as Angular: it has decorators or already sets the block. */
export function isAngularProject({ tsconfig, hasComponents }: AngularProject): boolean {
  return hasComponents || tsconfig.angularCompilerOptions !== undefined;
}

/** What is wrong with a project's template checking; empty when it is strict or not Angular. */
export function strictnessProblems(project: AngularProject): Array<string> {
  const options = project.tsconfig.angularCompilerOptions;

  if (options === undefined) {
    return project.hasComponents
      ? [`${project.root}: has components or directives but no angularCompilerOptions, so templates go unchecked`]
      : [];
  }

  const weakFlags = STRICT_FLAGS.flatMap((flag) =>
    options[flag] === true ? [] : [`${project.root}: angularCompilerOptions.${flag} must be true`],
  );

  const category = options.extendedDiagnostics?.defaultCategory;

  const weakCategory =
    category === REQUIRED_DIAGNOSTIC_CATEGORY
      ? []
      : [
          `${project.root}: angularCompilerOptions.extendedDiagnostics.defaultCategory must be "${REQUIRED_DIAGNOSTIC_CATEGORY}"`,
        ];

  return [...weakFlags, ...weakCategory];
}
