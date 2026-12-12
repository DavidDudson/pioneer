/** One ability a slot can take in place of the one it holds. */
export interface FamiliarSwapRow {
  /** The ability's content id, which is the value picked. */
  readonly id: string;
  readonly name: string;
  readonly disabledReason: undefined;
}

/** One of the day's abilities Versatile Form can change, and what it can change to. */
export interface FamiliarSwapView {
  /** The slot the ability is in, which the swap names. */
  readonly slot: string;
  /** The ability the slot holds now. */
  readonly name: string;
  readonly rows: ReadonlyArray<FamiliarSwapRow>;
}

/** The ability picked for a slot. */
export interface FamiliarSwapChoice {
  readonly slot: string;
  readonly selection: string;
}

/** Saves the ability picked for a slot. */
export type SaveFamiliarSwap = (choice: FamiliarSwapChoice) => Promise<void>;

/** Changes the ability in a slot to another; resolves once it is saved. */
export type SwapFamiliarAbility = (slot: string, selection: string) => Promise<void>;
