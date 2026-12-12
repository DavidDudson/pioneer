export {
  ACTION_COUNT,
  ActionCategory,
  ActionData,
  ActionMode,
  Frequency,
  FrequencyPeriod,
  TriggerEvent,
  TriggerEventType,
  UP_TO_MAX,
  Uses,
  FamiliarAbilityData,
  FamiliarAbilityPrerequisite,
  familiarAbilityOf,
  FamiliarAbilityType,
  FamiliarFeature,
  FamiliarKind,
  FamiliarPrerequisiteType,
  UNMAPPED_PREREQUISITES,
  Activation,
  ActivationName,
  Activations,
  ATTRIBUTE_MODIFIER_MAX,
  ATTRIBUTE_MODIFIER_MIN,
  Attribute,
  AttributeBoost,
  AttributeModifier,
  AttributeModifiers,
  AttributeModifiersWire,
  AttributeSchema,
  Charges,
  STAFF_CANTRIP,
  StaffRank,
  staffCharges,
  StaffSpells,
  Bulk,
  BulkCount,
  BulkWeight,
  Coin,
  Hardness,
  ItemCount,
  MaterialGrade,
  Price,
  Usage,
  UsageHands,
  UsageType,
  EtchingRestriction,
  FUNDAMENTAL_RUNE_ITEMS,
  FundamentalRune,
  PropertyRuneEnergies,
  PROPERTY_RUNES_MAX,
  PropertyRunes,
  ReinforcingGrade,
  RuneData,
  RunedItem,
  RUNE_GRADE_MAX,
  RuneGrade,
  RuneType,
  AmmunitionType,
  BaseWeapon,
  DiceCount,
  DieSize,
  PersistentDamage,
  WeaponDamage,
  WeaponData,
  WeaponGroup,
  ItemBonus,
  FormEffects,
  spellEffectId,
  DamageFormula,
  SpellDamageFormula,
  SPELL_RANK_MAX,
  SpellRank,
  uniqueItems,
  MagicTradition,
  MagicTraditionSchema,
  SpellcastingTraditionData,
  ConditionChange,
  ConditionData,
  ConditionDc,
  ConditionEffect,
  ConditionEnding,
  ConditionRemoval,
  ConditionRemovalEffect,
  removesConditions,
  ConditionGroup,
  ConditionStage,
  ConditionValues,
  ConditionTrigger,
  CompanionKind,
  companionRollOption,
  ContentKind,
  ContentKindSchema,
  contentId,
  ContentId,
  contentIdOf,
  ContentKey,
  contentKey,
  ContentPackId,
  contentPackId,
  EntrySlug,
  entrySlug,
  LORE_CHOICE_PREFIX,
  LORE_NAME_MAX_LENGTH,
  LORE_TOPIC_MAX,
  LoreChoice,
  LoreText,
  loreTopicSlug,
  PackId,
  Slug,
  slugKind,
  slugName,
  ContentText,
  EntryTextField,
  DAMAGE_GROUP_TYPES,
  DamageAdjustment,
  DamageAdjustmentTarget,
  DamageAdjustmentSubject,
  DamageAdjustmentTargetSchema,
  DamageContext,
  DamageContextSchema,
  DamageGroup,
  DamageGroupSchema,
  DamageType,
  DamageTypeData,
  DamageTypeSchema,
  DegreeChange,
  DegreeChangeSchema,
  DegreeOfSuccess,
  DegreeOfSuccessSchema,
  DamageException,
  Immunity,
  Trait,
  TraitData,
  traitId,
  SenseAcuity,
  SenseData,
  DisplayCategory,
  DisplayCategorySchema,
  DisplayHints,
  ExternalId,
  ExternalIds,
  Rarity,
  RaritySchema,
  StatisticData,
  StatisticDefinition,
  StatisticId,
  StatisticKind,
  StatisticKindSchema,
  SOURCE_SLUG_MAX,
  StatisticPer,
  Proficiency,
  ProficiencyBonusFormula,
  ProficiencyBonusTable,
  ProficiencySchema,
  Size,
  SizeSchema,
  ArmorClass,
  CONTENT_LEVEL_MAX,
  ContentLevel,
  DamageAmount,
  Dc,
  Feet,
  HitPoints,
  Level,
  LEVEL_MAX,
  LEVEL_MIN,
  Miles,
  Modifier,
  RulesMessage,
  ConditionValue,
  EventRef,
  InventoryItemId,
  ItemState,
  Origin,
  OriginHop,
  OriginHopKind,
  OverrideNote,
  parentOptions,
  RuleIndex,
  type ComparisonOperands,
  isPredicateComparison,
  isRollOptionOperand,
  isRollOptionStatement,
  Predicate,
  type PredicateComparison,
  type PredicateCompound,
  PREDICATE_DEPTH_MAX,
  PredicateNumber,
  PredicateStatement,
  predicateOf,
  flattenPredicate,
  tabledRule,
  RollOption,
  RollOptionTail,
  NamespaceKind,
  NamespaceKindSchema,
  RollOptionNamespace,
  RollOptionNamespaces,
  Domain,
  Selector,
  SkillSelector,
  SlotKey,
  ToggleKey,
  AonUrl,
  BookId,
  PageNumber,
  SourceKind,
  SourceRef,
  SourceTitle,
  WebUrl,
  ActorFormulaSource,
  type FormulaProblem,
  formulaProblems,
  FormulaSource,
  FOUNDRY_REFERENCES,
  type FoundryReference,
  FoundryReferencePattern,
  fromFoundryBadgePath,
  fromFoundryPath,
  isSourceReference,
  type KnownReference,
  knownReference,
  REFERENCE_CATALOGUE,
  type ReferenceDefinition,
  ReferenceKind,
  ReferencePattern,
  ReferenceScope,
  type SourceReference,
  ModifierType,
  ModifierTypeSchema,
  ActionCost,
  ActionCostSchema,
  type ActionCostNode,
  AreaKind,
  AreaKindSchema,
  BlockKind,
  type BlockNode,
  CheckDc,
  type CheckNode,
  type CheckOutcomes,
  DamageCategory,
  DamageCategorySchema,
  DamageInstance,
  type DamageNode,
  DurationCount,
  type DurationNode,
  DurationUnit,
  DurationUnitSchema,
  type HeadingNode,
  type InlineContent,
  InlineKind,
  InlineLabel,
  type InlineNode,
  type LineBreakNode,
  type ListNode,
  type ParagraphNode,
  type RefNode,
  RICH_TEXT_CONTAINERS_MAX,
  RICH_TEXT_DEPTH_MAX,
  RichText,
  RichTextHeadingLevel,
  RichTextString,
  type RuleNode,
  type TableNode,
  TextMark,
  TextMarkSchema,
  type TemplateNode,
  type TextNode,
} from '@pioneer/rules/core';

export { AncestryData, AncestryDefinition, AncestryId, LanguageList } from './ancestry';

export {
  DeityCategory,
  DeityData,
  DeityDomain,
  DeitySpell,
  DivineFont,
  Sanctification,
  SanctificationModal,
} from './deity';

export {
  BadgeReevaluation,
  EffectBadgeType,
  EffectCategory,
  EffectData,
  EffectDurationType,
  EffectExpiry,
} from './effect';

export { RitualCheckPick, RitualData } from './ritual';

export { ArmorData, CheckPenalty, ArmorGroup, ArmorItemCategory, ShieldData } from './armor';

export { ConsumableActivation, ConsumableCategory, ConsumableData } from './consumable';

export type { StaffRankSpells, SpellEffectEntry, JsonValue } from '@pioneer/rules/core';

export { EquipmentData, type ItemContainer, KitData, TreasureCategory, TreasureData } from './equipment';

export {
  BulkTenths,
  bulkInTenths,
  COPPER_PER_COIN,
  CopperValue,
  type ItemCosts,
  isEquipmentKind,
  itemCosts,
  priceInCopper,
  TENTHS_PER_BULK,
} from './equipment-facet-values';

export { DamageKind, HeighteningType, SpellData } from './spell';

export type { Heightening, SpellDamage, SpellVariant } from './spell';

export { CastTimeType, SpellDurationEnd, SpellDurationType, SpellRangeType, SpellTimeUnit } from './spell-casting';

export { SingleCastTime, TurnOwner } from './spell-casting';

export { TargetCountWord, TargetKind, TargetQualifier, TargetWithin, TargetYou } from './spell-targets';

export { FeatCategory, PrerequisiteClause, Take, UNLIMITED } from './feat';

export {
  COMPANION_MOUNTED,
  companionTierRollOption,
  IN_COMPANION_REACH,
  THREATENED_BY_COMPANION,
} from './companion-roll-option';

export { CompanionSpeciesData } from './companion-species';

export {
  CompanionSpecialization,
  CompanionSpecializationSchema,
  CompanionTier,
  CompanionTierSchema,
} from './companion-tier';

export {
  COMPANION_SKILL_ATTRIBUTE,
  CompanionAttack,
  CompanionMovement,
  CompanionMovements,
  CompanionSkill,
  CompanionSkillSchema,
  CompanionStatBlock,
} from './companion-stat-block';

export {
  EnvironmentConsequence,
  EnvironmentData,
  EnvironmentDamage,
  EnvironmentDamageCategory,
  EnvironmentRestriction,
} from './environment';

export {
  ContentPack,
  type ContentPackLoader,
  ContentPackManifest,
  ContentPackSchema,
  PackAncestry,
  PackCreature,
  PackStatistic,
  PackVisibility,
} from './content-pack';

export {
  CONTENT_FILTER_PROPERTIES,
  ContentFacetQuery,
  ContentListContract,
  ContentListPage,
  ContentListQuery,
  ContentSort,
} from './content-list';

export {
  ContentSearchContract,
  ContentSearchQuery,
  ContentSearchResult,
  SearchLimit,
  SearchOffset,
  SearchText,
  SearchTotal,
} from './content-search';

export { loadOrder, reaches, wouldCycle, type PackDependencyEdge } from './pack-dependencies';

export { LanguageData, LanguageScript } from './language';

export { VariantRuleData, VariantRuleId, VariantStructure } from './variant-rule';

export { mergeVariantLimits, VariantLimitValue, VariantRuleLimits } from './variant-rule-limits';

export { ContentEntry } from './typed-content-entry';

export { CreatureAbility, CreatureData, CreatureDefinition, KIND_DATA, VariantRuleDefinition } from './typed-content';

export {
  BundleBody,
  ByteCount,
  BundleEtag,
  BundleFile,
  BundleHash,
  BundlePath,
  bundleEtag,
  bundleLocale,
  bundlePath,
  ContentContract,
  ContentManifest,
  HomebrewContentContract,
  HomebrewManifestRequest,
  ManifestQuery,
} from './content-bundle';

export {
  CanonicalJson,
  canonicalJson,
  contentPackFromBundles,
  contentPackFromKindEntries,
  descriptionFromBundle,
  descriptionShard,
  entriesFromBundles,
} from './content-bundle';

export type {
  DescriptionBundle,
  DescriptionShard,
  FetchedKind,
  KindBundles,
  LocalisedDescription,
  PackBundles,
} from './content-bundle';

export {
  ContentEntryFile,
  ContentPackFile,
  contentPackFromContents,
  contentPackFromFiles,
  packContentsFromFiles,
} from './content-pack-file';

export type { PackContents, PackContentsLoader } from './content-pack-file';

export { AdditionalFeat, ArchetypeData, DEDICATION_LOCK_DEFAULT, DedicationLock } from './archetype';

export { REGISTERED_KINDS, type RegisteredKind } from './kind-data';

export { ClassRole, ClassRoleSchema, SkillCount } from './character-class';

export {
  COMMON_FACETS,
  CommonFacet,
  type FacetDefinition,
  FacetId,
  FacetLabel,
  FacetMessage,
  type FacetPath,
  FacetType,
  FacetValue,
  facetValues,
  FLAG_LABELS,
  FlagValue,
  leafFacetValues,
  RangeBound,
  RangeScale,
  type FacetDerive,
  type FacetLeaf,
  UNKNOWN,
} from './facet';

export { availableItems } from './available-items';

export { EntryFacets, entryFacets, FacetNumber } from './entry-facets';

export { facetsFor } from './kind-facets';

export {
  FEAT_CATEGORY_FACET,
  PREREQUISITES_MET_FACET,
  prerequisitesMetFacet,
  PrerequisiteValue,
  type PrerequisiteStatusOf,
} from './action-facets';

export {
  AreaValue,
  CastActions,
  castActions,
  DefenseValue,
  defenseValues,
  DurationValue,
  durationValues,
  RangeBand,
  rangeBands,
  TargetValue,
  targetValues,
} from './spell-facet-values';

export {
  DEFENSE_FACET,
  DURATION_FACET,
  RANGE_FACET,
  SPELL_FACETS,
  SpellFacet,
  SpellFacetMessage,
  TRADITION_FACET,
} from './spell-facets';

export {
  EntryCount,
  type FacetCounts,
  facetCounts,
  type FacetSelection,
  filterEntries,
  type FilterState,
  onlyValue,
  type RangeSelection,
  SelectionKind,
  type ValueCount,
  type ValuesSelection,
} from './facet-filter';

export type { QueryParams } from './query-params';

export {
  type AncestryEntry,
  ContentRegistry,
  type ContentSource,
  type CreatureEntry,
  type StatisticEntry,
  type VariantRuleEntry,
  variantLimitsInForce,
} from './content-registry';

export {
  resolveSupersession,
  supersessionOf,
  type Supersession,
  type SupersessionConflict,
  type SupersedingEntry,
} from './supersession';

export { CreatureId, CreatureRole, DamageTarget, NO_DEFENCES, NpcDetails, NpcLevelRange } from './creature';

export { CREATURE_FACETS } from './creature-facets';

export {
  CreatureDamage,
  CreatureItem,
  CreatureSense,
  CreatureSkill,
  CreatureSkillName,
  CreatureSpeed,
  CreatureSpell,
  CreatureSpellcasting,
  CreatureStrike,
  DamageBonus,
  ItemQuantity,
  MovementType,
  StrikeRange,
} from './creature-stat-block';

export {
  AonSourceUrl,
  Book,
  BookAuthors,
  BOOK_TITLES,
  bookTitle,
  BookLabel,
  Books,
  ErrataLabel,
  FoundryVersion,
  LICENSE_LABELS,
  PaizoStoreUrl,
  PRODUCT_LINE_LABELS,
  ProductLine,
  ProductLineSchema,
  Publisher,
  PUBLISHER_LABELS,
  LegacyImport,
} from './book';

export { sourceType, SourceEdition, SourceType } from './source-type';

export type { SourceTypeInput } from './source-type';

export { ContentLicense, ContentLicenseSchema, effectiveLicense, isLegacyLicense } from './license';

export { AonListedEntry, AonListingFile } from './aon-listing';

export { AonPagesFile } from './aon-pages';

export { AonSupersedesFile } from './aon-supersedes';

export { EnrichmentMapping, EnrichmentMappingFile } from './enrichment-mapping';

export { RuleElement, RuleElements } from './rule-element';

export {
  ModifierTarget,
  ModifierTargets,
  RuleDisplay,
  RuleElementKey,
  RuleNumber,
  RulePriority,
  RuleSlug,
  RuleValue,
} from './rule-element-base';

export {
  AdjustMode,
  AdjustModifierElement,
  ChangeElement,
  ChangeMode,
  DexterityCapElement,
  FlatModifierElement,
  ModifierValue,
  MultipleAttackPenaltyElement,
} from './rule-element-numbers';

export {
  CHOICES_MAX,
  ChoiceOption,
  ChoiceQuery,
  OwnedQuery,
  OWN_TRAIT_SOURCES,
  OwnTrait,
  ChoiceRef,
  isChoiceRef,
  ChoiceSetElement,
  ChoiceValue,
  GrantItemElement,
  RollOptionElement,
  RollOptionSuboption,
} from './rule-element-structure';

export {
  ItemAlterationElement,
  DescriptionAlterationMode,
  ItemProperty,
  ItemTag,
  NumericAlterationMode,
  NumericItemProperty,
  TraitAlterationMode,
} from './rule-element-item-alteration';

export { raisesPotency } from './rule-element-potency';

export { DefenceValue, ImmunityElement, ResistanceElement, WeaknessElement } from './rule-element-defences';

export { SenseElement } from './rule-element-sense';

export { LiftRestrictionElement } from './rule-element-lift-restriction';

export { GrantedShield, GrantShieldElement, HardnessBonus, ShardDamage } from './rule-element-grant-shield';

export { MovementCostElement } from './rule-element-movement-cost';

export { LanguageAccess, LanguageCount, LanguageElement } from './rule-element-language';

export { ActorTraitsElement } from './rule-element-actor-traits';

export { AdjustStrikeElement, StrikeElement, StrikeProperty } from './rule-element-strike';

export { NoteElement } from './rule-element-note';

export { CriticalHitCheckElement } from './rule-element-critical-hit-check';

export { PersistentFlatCheckElement } from './rule-element-persistent-flat-check';

export {
  CreatureCount,
  CriticalCondition,
  CriticalDamageAmountType,
  CriticalDamageTargetType,
  CriticalDurationType,
  CriticalEffectElement,
  CriticalEffectKind,
  CriticalTrigger,
  CriticalSaveStatistic,
} from './rule-element-critical-effect';

export type { CriticalDuration, CriticalSave } from './rule-element-critical-effect';

export { CriticalRangeElement, NaturalRoll } from './rule-element-critical-range';

export { CriticalWeaknessElement } from './rule-element-critical-weakness';

export { HitEffectElement, HitEffectKind } from './rule-element-hit-effect';

export { FlankingOverrideElement, LatchElement, ReactionBlockElement } from './rule-element-positioning';

export { CriticalSpecializationElement } from './rule-element-critical-specialization';

export {
  alternateSpecializationOf,
  criticalSpecializationOf,
  grievousSpecializationOf,
} from './critical-specialization';

export {
  SpecialStatisticBase,
  SpecialStatisticBaseSchema,
  SpecialStatisticElement,
  SpecialStatisticItemCasting,
  SpecialStatisticType,
} from './rule-element-special-statistic';

export {
  FastHealingElement,
  FastHealingType,
  HealingBonusElement,
  LoseHitPointsElement,
  TempHPElement,
  TurnStartSaveElement,
  TurnStartSaveTarget,
} from './rule-element-healing';

export { BattleFormBracket, BattleFormElement, BattleFormVariant, FormMovement } from './rule-element-battle-form';

export { CreatureSizeElement, SizeSteps } from './rule-element-creature-size';

export { AuraAffects, AuraElement, AuraEvent } from './rule-element-aura';

export {
  AdjustDegreeOfSuccessElement,
  AdjustedCheck,
  RollKept,
  RollTwiceElement,
  SubstituteEffect,
  SubstitutedRoll,
  SubstituteRollElement,
} from './rule-element-rolls';

export { DamageAlterationElement, DamageDiceCategory, DamageDiceElement, DamageProperty } from './rule-element-damage';

export {
  DeitySpellsElement,
  FOCUS_POOL_MAX,
  FocusPoints,
  FocusPoolElement,
  FocusPoolPoints,
  FocusSpellsElement,
  GrantedSpell,
  PoolSpellsElement,
  RepertoireCountElement,
  RepertoireDeitySpellsElement,
  InnateSpellsElement,
  RepertoireSpellsElement,
  SignatureSpellsElement,
  SLOT_COUNT_MAX,
  SlotCount,
  SlotRank,
  SpellcastingEntryElement,
  SpellPreparation,
  SpellSlotsElement,
} from './rule-element-spellcasting';

export {
  ArmorCategory,
  FAVORED_WEAPON,
  MartialCategory,
  MartialKind,
  MartialProficiencyElement,
  ProficiencyElement,
  ChoiceSelector,
  isChoiceSelector,
  RaisedRank,
  WeaponCategory,
} from './rule-element-proficiency';

export { contentBundles } from './content-bundle-write';

export type { ContentBundles, EntryTexts, LocaleTexts } from './content-bundle-write';

export { putUnsupportedPacks, unsupportedPacksOf } from './unsupported-packs';

export { LEGACY_CONTENT_VARIANT } from './legacy-content';
