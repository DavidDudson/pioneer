import { computed, inject, Injectable } from '@angular/core';
import { classPickerContent, originContent } from '@pioneer/character/domain';
import { LocaleFormat } from '@pioneer/frontier';
import { ContentLoader } from '@pioneer/rules/data-access';
import { injectQuery } from '@tanstack/angular-query-experimental';

import { CHARACTER_CONTENT_KINDS, contentRegistryQuery } from './content-registry-query';

/** One choice in a filter's list: a content id, as text for a select, and its name. */
export interface FilterOption {
  readonly value: string;
  readonly label: string;
}

/** The classes and ancestries the list can be filtered by: every one of the loaded packs, by name. */
@Injectable({ providedIn: 'root' })
export class CharacterFilterOptions {
  readonly #content = inject(ContentLoader);
  readonly #format = inject(LocaleFormat);
  readonly #registry = injectQuery(() =>
    contentRegistryQuery(this.#content, CHARACTER_CONTENT_KINDS, {
      homebrew: [],
      unsupported: [],
      variants: [],
      prefetch: false,
    }),
  );

  /** Every loaded class, by name; none while the content loads. */
  public readonly classes = computed((): ReadonlyArray<FilterOption> => {
    const registry = this.#registry.data();

    return registry === undefined
      ? []
      : classPickerContent(registry)
          .classes.map(({ id, name }): FilterOption => ({ value: id, label: name }))
          .toSorted((left, right) => this.#format.compareNames(left.label, right.label));
  });

  /** The loaded content has no class with this id: an import kept an id no loaded pack knows. */
  public isUnknownClass(id: string): boolean {
    return this.#registry.data() !== undefined && !this.classes().some((option) => option.value === id);
  }

  /** The class's name, its id while the content loads, empty while the class slot is unpicked. */
  public className(id: string | undefined): string {
    if (id === undefined || id === '') {
      return '';
    }

    return this.classes().find((option) => option.value === id)?.label ?? id;
  }

  /** Every loaded ancestry, by name; none while the content loads. */
  public readonly ancestries = computed((): ReadonlyArray<FilterOption> => {
    const registry = this.#registry.data();

    return registry === undefined
      ? []
      : originContent(registry)
          .ancestries.map(({ id, name }): FilterOption => ({ value: id, label: name }))
          .toSorted((left, right) => this.#format.compareNames(left.label, right.label));
  });
}
