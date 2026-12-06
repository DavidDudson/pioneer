/**
 * What counts as a colour literal, shared by `tools/theme-contract.ts` (stylesheets) and the
 * `pioneer/no-colour-literal` oxlint rule (TypeScript). Colour lives in tokens: a hue is written once, in a
 * theme file, and every other value reads a token (.claude/rules/frontier/theme.md, "Theme contract").
 */

const HEX = /#[\da-f]{3,8}\b/iu;
const WHOLE_HEX = /^#[\da-f]{3,8}$/iu;
const COLOUR_FUNCTION = /\b(?:oklch|oklab|lch|lab|rgba?|hsla?|hwb|color)\(/iu;
const QUOTED = /(?<quote>["'])(?:(?!\k<quote>).)*\k<quote>/gu;
const CUSTOM_IDENT = /--[\w-]+/gu;
const URL_CALL = /url\([^)]*\)/giu;

const NAMED_COLOURS: ReadonlyArray<string> = [
  'aliceblue',
  'antiquewhite',
  'aqua',
  'aquamarine',
  'azure',
  'beige',
  'bisque',
  'black',
  'blanchedalmond',
  'blue',
  'blueviolet',
  'brown',
  'burlywood',
  'cadetblue',
  'chartreuse',
  'chocolate',
  'coral',
  'cornflowerblue',
  'cornsilk',
  'crimson',
  'cyan',
  'darkblue',
  'darkcyan',
  'darkgoldenrod',
  'darkgray',
  'darkgreen',
  'darkgrey',
  'darkkhaki',
  'darkmagenta',
  'darkolivegreen',
  'darkorange',
  'darkorchid',
  'darkred',
  'darksalmon',
  'darkseagreen',
  'darkslateblue',
  'darkslategray',
  'darkslategrey',
  'darkturquoise',
  'darkviolet',
  'deeppink',
  'deepskyblue',
  'dimgray',
  'dimgrey',
  'dodgerblue',
  'firebrick',
  'floralwhite',
  'forestgreen',
  'fuchsia',
  'gainsboro',
  'ghostwhite',
  'gold',
  'goldenrod',
  'gray',
  'green',
  'greenyellow',
  'grey',
  'honeydew',
  'hotpink',
  'indianred',
  'indigo',
  'ivory',
  'khaki',
  'lavender',
  'lavenderblush',
  'lawngreen',
  'lemonchiffon',
  'lightblue',
  'lightcoral',
  'lightcyan',
  'lightgoldenrodyellow',
  'lightgray',
  'lightgreen',
  'lightgrey',
  'lightpink',
  'lightsalmon',
  'lightseagreen',
  'lightskyblue',
  'lightslategray',
  'lightslategrey',
  'lightsteelblue',
  'lightyellow',
  'lime',
  'limegreen',
  'linen',
  'magenta',
  'maroon',
  'mediumaquamarine',
  'mediumblue',
  'mediumorchid',
  'mediumpurple',
  'mediumseagreen',
  'mediumslateblue',
  'mediumspringgreen',
  'mediumturquoise',
  'mediumvioletred',
  'midnightblue',
  'mintcream',
  'mistyrose',
  'moccasin',
  'navajowhite',
  'navy',
  'oldlace',
  'olive',
  'olivedrab',
  'orange',
  'orangered',
  'orchid',
  'palegoldenrod',
  'palegreen',
  'paleturquoise',
  'palevioletred',
  'papayawhip',
  'peachpuff',
  'peru',
  'pink',
  'plum',
  'powderblue',
  'purple',
  'rebeccapurple',
  'red',
  'rosybrown',
  'royalblue',
  'saddlebrown',
  'salmon',
  'sandybrown',
  'seagreen',
  'seashell',
  'sienna',
  'silver',
  'skyblue',
  'slateblue',
  'slategray',
  'slategrey',
  'snow',
  'springgreen',
  'steelblue',
  'tan',
  'teal',
  'thistle',
  'tomato',
  'turquoise',
  'violet',
  'wheat',
  'white',
  'whitesmoke',
  'yellow',
  'yellowgreen',
];

const NAMED = new Set(NAMED_COLOURS);
const WORD = /(?<![\w-])[a-z]+(?![\w-])/giu;

/** The value with what cannot be a colour taken out: quoted text, `url()` targets and `--custom-property` names. */
function withoutNonColours(value: string): string {
  return value.replaceAll(URL_CALL, '').replaceAll(QUOTED, '').replaceAll(CUSTOM_IDENT, '');
}

/**
 * A colour in TypeScript text: a string that is one hex colour, or holds a colour function (`oklch()`, `rgb()`, …).
 * A hex inside prose is not one (`Adventure Path #151`).
 */
export function findColourNotation(text: string): string | undefined {
  const [whole] = WHOLE_HEX.exec(text.trim()) ?? [];
  const [fn] = COLOUR_FUNCTION.exec(text) ?? [];

  return whole ?? fn;
}

/**
 * The first colour literal in a CSS declaration value: hex, a colour function or a named colour (`black`).
 * `transparent`, `currentcolor` and the system colours are not literals.
 */
export function findCssColourLiteral(value: string): string | undefined {
  const bare = withoutNonColours(value);
  const named = bare.match(WORD)?.find((word) => NAMED.has(word.toLowerCase()));

  const [hex] = HEX.exec(bare) ?? [];
  const [fn] = COLOUR_FUNCTION.exec(bare) ?? [];

  return hex ?? fn ?? named;
}
