import type { ContentId, FamiliarAbilityType, FrequencyPeriod, RichText, SourceRef } from '@pioneer/rules/sdk';

/** What an ability with a frequency has left today. */
export interface FamiliarAbilityUses {
  /** The key the page spends the use under. */
  readonly key: string;
  readonly current: number;
  readonly max: number;
  /** The period its uses come back over; says when a spent ability can be used again. */
  readonly recharge: FrequencyPeriod;
}

/** One of the familiar's or master's abilities of the day, as the sheet shows it. */
export interface FamiliarAbilityView {
  readonly id: ContentId;
  readonly name: string;
  /** Whether it changes the familiar or its master. */
  readonly type: FamiliarAbilityType;
  /** Its rules text, as the content words it. */
  readonly text: RichText;
  readonly sources: ReadonlyArray<SourceRef>;
  /** What gives it to the sheet, such as the familiar a master ability comes from; absent for the familiar's own. */
  readonly source?: string | undefined;
  /** Its uses today; absent for an ability without a frequency. */
  readonly uses: FamiliarAbilityUses | undefined;
}
