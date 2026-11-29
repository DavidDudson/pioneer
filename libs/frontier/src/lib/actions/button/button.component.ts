import { booleanAttribute, ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import type { ValueOf } from '@pioneer/shared/kernel';
import { cva, cx } from 'class-variance-authority';

import { AsyncStatus } from '../../async/async-action';
import { motionVariants, Size } from '../../tokens';

export const ButtonVariant = {
  Primary: 'primary',
  Secondary: 'secondary',
  Ghost: 'ghost',
  /** One row of a menu or dropdown panel: the panel's full width, content left-aligned, the accent when pressed. */
  Menu: 'menu',
  Danger: 'danger',
  /** A text value button: border and text in the accent, on a muted accent background. */
  OutlineSubtle: 'outline-subtle',
  /**
   * A value button that is neutral until its cues say otherwise. The text colour says whether what applies is positive
   * or negative (`cueTone`), the background marks a positive or negative fill (`cueFill`) and the border a mark
   * (`cueMarked`).
   */
  Cue: 'cue',
  /** Looks like the text it sits in; e.g. an inline-edit read view. Sized by its content. */
  Inline: 'inline',
  /** Looks like a text input: bordered on a sunken background, the width of its container. An inline-edit read view. */
  Field: 'field',
  /** A standalone on/off button, filled with the accent when on. Features use `fr-toggle-button`. */
  Toggle: 'toggle',
  /** One option of a segmented control, filled with the accent when chosen. Features use `fr-segmented`. */
  Segment: 'segment',
} as const;

export type ButtonVariant = ValueOf<typeof ButtonVariant>;

/** The shared sizes plus `xs`, which only a button has. */
export type ButtonSize = Size | 'xs';

/** The sign of what a cue button shows: positive, negative, or neither. */
export const CueTone = { Neutral: 'neutral', Positive: 'positive', Negative: 'negative' } as const;

export type CueTone = ValueOf<typeof CueTone>;

/** The background of a cue button: none, or a positive or negative fill. */
export const CueFill = { None: 'none', Positive: 'positive', Negative: 'negative' } as const;

export type CueFill = ValueOf<typeof CueFill>;

export const ButtonType = { Button: 'button', Submit: 'submit' } as const;

export type ButtonType = ValueOf<typeof ButtonType>;

/**
 * Forced colours keep only system colours, so the accent fill of a pressed toggle or segment would vanish. Fill it
 * with Highlight instead. The hover and active pairs are needed too: `aria-pressed:hover:` is more specific than
 * `forced-colors:aria-pressed:`, and its theme colour would be replaced by the user's background.
 */
const forcedPressed = cva([
  'forced-colors:aria-pressed:border-system-highlight forced-colors:aria-pressed:bg-system-highlight',
  'forced-colors:aria-pressed:text-system-highlight-text forced-colors:aria-pressed:hover:bg-system-highlight',
  'forced-colors:aria-pressed:hover:text-system-highlight-text forced-colors:aria-pressed:active:bg-system-highlight',
])();

/** The same fill for a segment chosen through `aria-checked` (a radio), which has no `aria-pressed`. */
const forcedChecked = cva([
  'forced-colors:aria-checked:border-system-highlight forced-colors:aria-checked:bg-system-highlight',
  'forced-colors:aria-checked:text-system-highlight-text forced-colors:aria-checked:hover:bg-system-highlight',
  'forced-colors:aria-checked:hover:text-system-highlight-text forced-colors:aria-checked:active:bg-system-highlight',
])();

/**
 * Touch first: every size is at least 44px tall unless the pointer is fine.
 * Under forced colours every variant gets a border, since a fill no longer marks the button's edge.
 */
const buttonVariants = cva(
  [
    'inline-flex items-center gap-xs font-ui whitespace-nowrap',
    `transition-colors ${motionVariants.move} focus-visible:focus-ring`,
    'disabled:cursor-not-allowed disabled:opacity-disabled aria-busy:cursor-progress',
    'status-border forced-colors:border',
  ],
  {
    variants: {
      variant: {
        primary:
          'justify-center bg-accent-solid font-medium text-accent-on-solid hover:bg-accent-solid-hover active:bg-accent-solid-active',
        secondary:
          'justify-center border border-line-default bg-surface-base font-medium text-fg-default hover:bg-surface-sunken',
        ghost: 'justify-center font-medium text-fg-default hover:bg-surface-sunken',
        menu: [
          'w-full justify-start font-medium text-start text-fg-default hover:bg-surface-sunken',
          'aria-pressed:bg-accent-subtle aria-pressed:text-accent-fg',
        ].join(' '),
        'outline-subtle': [
          'justify-center font-medium border border-accent-line bg-accent-subtle text-accent-fg',
          'hover:border-accent-solid hover:text-accent-fg',
        ].join(' '),
        cue: 'justify-center border font-medium',
        danger:
          'justify-center bg-danger-solid font-medium text-danger-on-solid hover:bg-danger-solid-hover active:bg-danger-solid-active',
        field:
          'min-h-control-md w-full min-w-none justify-between border border-line-default bg-surface-sunken px-sm text-start text-body text-fg-default hover:border-accent-line',
        inline:
          'min-h-control-sm min-w-none px-inset-control text-start text-body text-fg-default hover:bg-surface-sunken',
        toggle: [
          'justify-center font-medium border border-line-default bg-surface-base text-fg-default hover:bg-surface-sunken',
          'aria-pressed:border-accent-solid aria-pressed:bg-accent-solid aria-pressed:text-accent-on-solid',
          'aria-pressed:hover:bg-accent-solid-hover aria-pressed:active:bg-accent-solid-active',
          forcedPressed,
        ].join(' '),
        segment: [
          'w-full justify-center font-medium text-fg-muted hover:bg-surface-sunken hover:text-fg-default',
          'aria-pressed:bg-accent-solid aria-pressed:text-accent-on-solid aria-pressed:hover:bg-accent-solid-hover',
          'aria-pressed:hover:text-accent-on-solid',
          'aria-checked:bg-accent-solid aria-checked:text-accent-on-solid aria-checked:hover:bg-accent-solid-hover',
          'aria-checked:hover:text-accent-on-solid',
          forcedPressed,
          forcedChecked,
        ].join(' '),
      } satisfies Record<ButtonVariant, string>,
      size: {
        xs: 'min-h-control-xs text-caption',
        sm: 'min-h-control-sm text-label',
        md: 'min-h-control-md text-body',
        lg: 'min-h-control-lg text-lead',
        /** Content-sized; used by the inline variant. */
        fit: '',
      },
      /** Just an icon: as wide as it is tall, so the touch target stays square. */
      iconOnly: { true: 'aspect-square justify-center', false: '' },
    },
    compoundVariants: [
      { iconOnly: false, size: 'xs', class: 'px-xs' },
      { iconOnly: false, size: 'sm', class: 'px-sm' },
      { iconOnly: false, size: 'md', class: 'px-md' },
      { iconOnly: false, size: 'lg', class: 'px-lg' },
      // An icon-only button is square: a fixed height gives `aspect-square` its width.
      { iconOnly: true, size: 'xs', class: 'h-control-xs' },
      { iconOnly: true, size: 'sm', class: 'h-control-sm' },
      { iconOnly: true, size: 'md', class: 'h-control-md' },
      { iconOnly: true, size: 'lg', class: 'h-control-lg' },
    ],
    defaultVariants: { iconOnly: false },
  },
);

/**
 * What a cue button shows beyond its label, each independent of the others. Each cue's off state is the neutral look,
 * so no two classes set the same property. Colour alone never carries a cue.
 */
const cueClasses = cva('', {
  variants: {
    tone: { neutral: 'text-fg-default', positive: 'text-cue-positive-fg', negative: 'text-cue-negative-fg' },
    fill: { none: 'bg-surface-sunken', positive: 'bg-cue-positive-bg', negative: 'bg-cue-negative-bg' },
    marked: {
      true: 'border-cue-marked-line hover:border-cue-marked-line',
      false: 'border-line-default hover:border-accent-line',
    },
  },
});

/**
 * A button. Renders a native `<button>`; handle presses with `(pressed)`.
 * For actions that call the server use `fr-async-button`.
 *
 * ```html
 * <fr-button variant="primary" (pressed)="next()">Next</fr-button>
 * ```
 */
@Component({
  selector: 'fr-button',
  templateUrl: './button.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'contents' },
})
export class Button {
  public readonly variant = input<ButtonVariant>(ButtonVariant.Secondary);
  /** `xs` is a compact control for a dense panel: smaller only under a fine pointer, like every size. */
  public readonly size = input<ButtonSize>(Size.Md);
  public readonly type = input<ButtonType>(ButtonType.Button);
  public readonly disabled = input(false, { transform: booleanAttribute });
  /** Work is in flight: announced as busy and presses are ignored, but focus stays. */
  public readonly busy = input(false, { transform: booleanAttribute });
  /** The state of an action this button runs, shown on its border: a turning arc while pending, a green or red flash after. */
  public readonly status = input<AsyncStatus>(AsyncStatus.Idle);
  /** Accessible name when the visible content is not enough (e.g. a value to edit). */
  public readonly ariaLabel = input<string | undefined>(undefined);
  public readonly describedBy = input<string | undefined>(undefined);
  /** Id of the native button, so a field's `<label for>` can name it. */
  public readonly controlId = input<string | undefined>(undefined);
  /** Announced as invalid; set by a control composed inside `fr-field`. */
  public readonly invalid = input(false, { transform: booleanAttribute });
  /**
   * Announces the button as pressed or not (`aria-pressed`); the `toggle` and `segment` variants fill
   * with the accent when on. Unset for a plain button. Features use `fr-toggle-button` or `fr-segmented`.
   */
  public readonly toggled = input<boolean | undefined>(undefined);
  /** The button is one option of a single choice (`role="radio"`) and whether it is the chosen one (`aria-checked`). */
  public readonly checked = input<boolean | undefined>(undefined);
  /** An explicit role, for a button that is one option of a group (`radio`). Unset for a plain button. */
  public readonly optionRole = input<'radio' | undefined>(undefined);
  /** The button opens a popup, and whether it is open now (`aria-expanded`, `aria-haspopup`). Unset for a plain button. */
  public readonly expanded = input<boolean | undefined>(undefined);
  /** Id of the element this button opens or controls (`aria-controls`). */
  public readonly controls = input<string | undefined>(undefined);
  /** The content is a lone `fr-icon`: a square button. Give it an `ariaLabel`. */
  public readonly iconOnly = input(false, { transform: booleanAttribute });
  /** The `cue` variant's text colour: green when positive, red when negative. */
  public readonly cueTone = input<CueTone>(CueTone.Neutral);
  /** The `cue` variant's background: a positive or negative fill. */
  public readonly cueFill = input<CueFill>(CueFill.None);
  /** The `cue` variant's border: marked in the info colour. */
  public readonly cueMarked = input(false, { transform: booleanAttribute });
  public readonly pressed = output<MouseEvent>();

  protected readonly dataStatus = computed(() => (this.status() === AsyncStatus.Idle ? undefined : this.status()));
  protected readonly classes = computed(() => {
    const variant = this.variant();

    const base = buttonVariants({
      variant,
      size: variant === ButtonVariant.Inline || variant === ButtonVariant.Field ? 'fit' : this.size(),
      iconOnly: this.iconOnly(),
    });

    return variant === ButtonVariant.Cue
      ? cx(base, cueClasses({ tone: this.cueTone(), fill: this.cueFill(), marked: this.cueMarked() }))
      : base;
  });

  protected press(event: MouseEvent): void {
    if (this.busy()) {
      // Also stops a busy submit button from submitting its form again.
      event.preventDefault();

      return;
    }

    this.pressed.emit(event);
  }
}
