import { describe, expect, test } from 'bun:test';

import { declaresComponent, isAngularProject, strictnessProblems } from './angular-strictness.ts';
import type { AngularProject } from './angular-strictness.ts';

type Tsconfig = AngularProject['tsconfig'];

const STRICT = {
  strictTemplates: true,
  strictInjectionParameters: true,
  strictInputAccessModifiers: true,
  strictStandalone: true,
  typeCheckHostBindings: true,
  extendedDiagnostics: { defaultCategory: 'error' },
};

function project(angularCompilerOptions: Tsconfig['angularCompilerOptions'], hasComponents = true): AngularProject {
  return { root: 'libs/x/ui', tsconfig: { angularCompilerOptions }, hasComponents };
}

describe('declaresComponent', () => {
  test('finds a component and a directive', () => {
    expect(declaresComponent('@Component({ selector: "a" })\nexport class A {}')).toBe(true);
    expect(declaresComponent('@Directive ({})\nexport class A {}')).toBe(true);
  });

  test('ignores a decorator named in a comment or string', () => {
    expect(declaresComponent('// Example: @Component({})\nexport class A {}')).toBe(false);
    expect(declaresComponent('/**\n * @Directive({})\n */\nexport class A {}')).toBe(false);
    expect(declaresComponent("const text = '@Component({})';")).toBe(false);
  });

  test('finds an indented decorator', () => {
    expect(declaresComponent('  @Component({})\nclass A {}')).toBe(true);
  });

  test('ignores other decorators', () => {
    expect(declaresComponent('@Injectable()\nexport class A {}')).toBe(false);
  });
});

describe('strictnessProblems', () => {
  test('passes a strict project', () => {
    expect(strictnessProblems(project(STRICT))).toEqual([]);
  });

  test('fails components with no angularCompilerOptions', () => {
    expect(strictnessProblems(project(undefined))).toEqual([
      'libs/x/ui: has components or directives but no angularCompilerOptions, so templates go unchecked',
    ]);
  });

  test('passes a project with neither decorators nor the block', () => {
    expect(strictnessProblems(project(undefined, false))).toEqual([]);
  });

  test.each([
    'strictTemplates',
    'strictInjectionParameters',
    'strictInputAccessModifiers',
    'strictStandalone',
    'typeCheckHostBindings',
  ])('fails when %s is false or missing', (flag) => {
    const message = `libs/x/ui: angularCompilerOptions.${flag} must be true`;

    expect(strictnessProblems(project({ ...STRICT, [flag]: false }))).toEqual([message]);
    expect(strictnessProblems(project({ ...STRICT, [flag]: undefined }))).toEqual([message]);
  });

  test('fails a weaker diagnostics category or none', () => {
    const message = 'libs/x/ui: angularCompilerOptions.extendedDiagnostics.defaultCategory must be "error"';

    expect(strictnessProblems(project({ ...STRICT, extendedDiagnostics: { defaultCategory: 'warning' } }))).toEqual([
      message,
    ]);
    expect(strictnessProblems(project({ ...STRICT, extendedDiagnostics: undefined }))).toEqual([message]);
  });

  test('checks a block even with no decorators', () => {
    expect(strictnessProblems(project({ ...STRICT, strictTemplates: false }, false))).toHaveLength(1);
  });
});

describe('isAngularProject', () => {
  test('is Angular with decorators or the block', () => {
    expect(isAngularProject(project(undefined, true))).toBe(true);
    expect(isAngularProject(project(STRICT, false))).toBe(true);
    expect(isAngularProject(project(undefined, false))).toBe(false);
  });
});
