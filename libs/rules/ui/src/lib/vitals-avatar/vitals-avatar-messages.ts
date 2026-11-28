/** Message keys the vitals avatar renders with, spelled out so the key check sees them. */
export const VitalsAvatarMessage = {
  Hp: 'rules.vitalsAvatar.hp',
  HpTemp: 'rules.vitalsAvatar.hpTemp',
  /** Shared with the condition badge, which words the same states. */
  Bloodied: 'rules.conditionBadge.bloodied',
  Dying: 'rules.conditionBadge.name.dying',
} as const;
