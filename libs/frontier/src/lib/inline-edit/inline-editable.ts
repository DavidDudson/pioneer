import { inject, InjectionToken } from '@angular/core';
import type { ModelSignal, OutputRef, Provider, Type } from '@angular/core';

/** What `frInlineEditor` needs from the control it sits on: its value, and its Enter and Escape. */
export interface InlineEditable<TValue> {
  readonly value: ModelSignal<TValue>;
  readonly committed: OutputRef<void>;
  readonly cancelled: OutputRef<void>;
}

export const INLINE_EDITABLE = new InjectionToken<InlineEditable<unknown>>('InlineEditable');

/**
 * Lets `frInlineEditor` bind to a component with a `value` model, `committed` and `cancelled`. Add it to the
 * component's `providers`, naming the class in a function, as `provideInlineEditable(() => TextInput)`: the class is
 * not declared yet where its own decorator runs.
 */
export function provideInlineEditable(editable: () => Type<unknown>): Provider {
  return { provide: INLINE_EDITABLE, useFactory: () => inject(editable()) };
}
