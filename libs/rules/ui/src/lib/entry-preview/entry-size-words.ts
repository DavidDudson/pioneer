import type { SizeEffect } from '@pioneer/rules/engine';
import { SizeSteps } from '@pioneer/rules/rule-elements';
import { SizeSchema } from '@pioneer/rules/sdk';

import { SIZE_MESSAGES } from '../build-summary/build-summary-messages';
import { EntryPreviewMessage } from './entry-preview-messages';
import type { StrikeWordsContext } from './entry-strike-words';

/** "Becomes Large", "Two sizes larger". */
export function sizeWords(line: SizeEffect, { i18n, marked }: StrikeWordsContext): string {
  const named = SizeSchema.safeParse(line.to);

  if (named.success) {
    return marked(line.status, EntryPreviewMessage.EffectSizeTo, { size: i18n.translate(SIZE_MESSAGES[named.data]) });
  }

  const steps = SizeSteps.parse(line.to);

  return marked(line.status, steps < 0 ? EntryPreviewMessage.EffectSizeSmaller : EntryPreviewMessage.EffectSizeLarger, {
    steps: String(Math.abs(steps)),
    hasMaximum: line.maximumSize === undefined ? 'no' : 'yes',
    maximum: line.maximumSize === undefined ? '' : i18n.translate(SIZE_MESSAGES[line.maximumSize]),
  });
}
