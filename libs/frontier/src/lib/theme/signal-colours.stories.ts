import type { Meta, StoryObj } from '@analogjs/storybook-angular';

type SignalColoursStory = StoryObj;

interface Swatch {
  readonly name: string;
  readonly token: string;
}

interface Family {
  readonly title: string;
  readonly swatches: ReadonlyArray<Swatch>;
}

const swatch = (group: string, names: ReadonlyArray<string>): ReadonlyArray<Swatch> =>
  names.map((name) => ({ name, token: `--fr-${group}-${name}` }));

const FAMILIES: ReadonlyArray<Family> = [
  {
    title: 'Damage types',
    swatches: swatch('damage', [
      'physical',
      'holy',
      'fire',
      'cold',
      'electricity',
      'acid',
      'poison',
      'sonic',
      'force',
      'mental',
      'void',
      'vitality',
      'spirit',
      'bleed',
    ]),
  },
  { title: 'Rune tiers', swatches: swatch('rune', ['base', 'greater', 'major', 'mythic', 'void']) },
  {
    title: 'Flashes',
    swatches: [
      { name: 'celebrate', token: '--fr-celebrate' },
      { name: 'alarm', token: '--fr-alarm' },
    ],
  },
];

/**
 * Fixed-hue colours generated from one hue list (`src/tokens/signal-hues.json`): lightness is solved per mode to reach
 * the list's contrast on every surface, and `check:contrast` fails when two damage hues blur together in simulated
 * colour-blind vision. Each type is named beside its colour. Switch the mode in the toolbar.
 */
const meta: Meta = {
  title: 'Foundations/Signal colours',
  parameters: { layout: 'padded' },
  render: () => ({
    props: { families: FAMILIES },
    template: `
      <div class="flex flex-col gap-lg text-fg-default">
        @for (family of families; track family.title) {
          <div class="flex flex-col gap-xs">
            <div class="text-label">{{ family.title }}</div>
            <fr-grid minItem="sm" gap="xs">
              @for (swatch of family.swatches; track swatch.token) {
                <div class="flex flex-col text-caption">
                  <div class="h-touch" [style.background-color]="'var(' + swatch.token + ')'"></div>
                  <span [style.color]="'var(' + swatch.token + ')'">{{ swatch.name }}</span>
                </div>
              }
            </fr-grid>
          </div>
        }
      </div>
    `,
  }),
};

export default meta;

export const Default: SignalColoursStory = {};
