import { listFiles, readParsed } from './load.ts';
import { BacklogFile } from './schemas.ts';
import type { BacklogItem, Gap } from './schemas.ts';
import { Bucket, Tally } from './tally.ts';

const ENRICHER_WIDTH = 60;

interface Label {
  readonly bucket: string;
  readonly name: string;
}

/** What each kind of backlog gap is counted under. */
const LABELS = new Map<string, (gap: Gap) => Label>([
  ['rule', (gap): Label => ({ bucket: Bucket.Rule, name: gap.key ?? '' })],
  ['field', (gap): Label => ({ bucket: Bucket.Field, name: `${gap.field ?? ''} (${gap.reason ?? ''})` })],
  ['trait', (gap): Label => ({ bucket: Bucket.Trait, name: gap.trait ?? '' })],
  ['text', (gap): Label => ({ bucket: Bucket.Text, name: `${gap.reason ?? ''} ${gap.key ?? ''}` })],
  ['enricher', (gap): Label => ({ bucket: Bucket.Text, name: (gap.enricher ?? '').slice(0, ENRICHER_WIDTH) })],
  ['markup', (gap): Label => ({ bucket: Bucket.Text, name: gap.markup ?? '' })],
  ['reference', (gap): Label => ({ bucket: Bucket.Reference, name: `reference ${gap.entry ?? ''}` })],
  ['link', (gap): Label => ({ bucket: Bucket.Reference, name: `link ${gap.entry ?? ''}` })],
]);

function tallyGap(tally: Tally, gap: Gap, who: string): void {
  const label = LABELS.get(gap.type)?.(gap);

  if (label !== undefined) {
    tally.add(label.bucket, label.name, who);
  }
}

function tallyEntry(tally: Tally, item: BacklogItem): void {
  const who = `${item.pack ?? ''}/${item.slug ?? ''}`;

  if (item.leftOut !== undefined) {
    tally.add(Bucket.LeftOut, item.leftOut.reason, who);
  }

  for (const gap of item.gaps) {
    tallyGap(tally, gap, who);
  }
}

function tallyItem(tally: Tally, item: BacklogItem): void {
  if (item.type === 'entry') {
    tallyEntry(tally, item);
  } else if (item.type === 'vocabulary') {
    tally.add(Bucket.Vocabulary, `${item.kind ?? ''} ${item.reason ?? ''}`, `${item.kind ?? ''}:${item.slug ?? ''}`);
  }
}

/** What the import could not carry over, from every pack's backlog (content/import/<pack>.json). */
export async function backlogTally(): Promise<Tally> {
  const files = await listFiles('content/import', '*.json');
  const parsed = await Promise.all(files.map(async (file) => readParsed(file, BacklogFile)));
  const tally = new Tally();

  for (const item of parsed.flatMap((file) => file?.backlog ?? [])) {
    tallyItem(tally, item);
  }

  return tally;
}
