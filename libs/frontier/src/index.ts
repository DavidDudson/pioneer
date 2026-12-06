// Actions
export { AsyncButton } from './lib/actions/async-button/async-button.component';

export { Breadcrumbs, type BreadcrumbItem } from './lib/actions/breadcrumbs/breadcrumbs.component';

export { Button, ButtonType, ButtonVariant, CueFill, CueTone } from './lib/actions/button/button.component';

export { FileButton, FileReadAs } from './lib/actions/file-button/file-button.component';

export { GiftBadge } from './lib/actions/gift-badge/gift-badge.component';

export { Link, type LinkTarget } from './lib/actions/link/link.component';

export { Step } from './lib/actions/stepper/step.component';

export { StepBody } from './lib/actions/stepper/step-body.directive';

export { Stepper } from './lib/actions/stepper/stepper.component';

export { Tab } from './lib/actions/tab/tab.component';

export { TabList } from './lib/actions/tab-list/tab-list.component';

export { TabBody } from './lib/actions/tab-panel/tab-body.directive';

export { TabPanel } from './lib/actions/tab-panel/tab-panel.component';

export { Tabs } from './lib/actions/tabs/tabs.component';

export { TabsAppearance, TabsOrientation } from './lib/actions/tabs/tabs-appearance';

// Async
export {
  type AsyncAction,
  type AsyncActionOptions,
  AsyncStatus,
  injectAsyncAction,
  SUCCESS_FLASH,
} from './lib/async/async-action';

export { AsyncIndicator } from './lib/async/async-indicator/async-indicator.component';

export { AsyncItem, type AsyncItemContext } from './lib/async/async-list/async-item.directive';

export { AsyncList } from './lib/async/async-list/async-list.component';

export { AsyncData } from './lib/async/async-region/async-data.directive';

export { AsyncEmpty } from './lib/async/async-region/async-empty.directive';

export { AsyncError } from './lib/async/async-region/async-error.directive';

export { AsyncFilteredEmpty } from './lib/async/async-region/async-filtered-empty.directive';

export { AsyncPending } from './lib/async/async-region/async-pending.directive';

export type { AsyncQuery } from './lib/async/async-region/async-query';

export { AsyncRegion } from './lib/async/async-region/async-region.component';

export { LoadMore } from './lib/async/load-more/load-more.component';

export { LoadMoreItem } from './lib/async/load-more/load-more-item.directive';

export type { LoadMoreQuery, PageFetch } from './lib/async/load-more/load-more-query';

// Plain controls (inline editing)

export { FilterKind, FilterOperator, defaultOperator } from './lib/controls/filter-bar/filter-bar.types';

export { filterCodec } from './lib/controls/filter-bar/filter-codec';

export type { FilterCodec } from './lib/controls/filter-bar/filter-codec';

export type {
  FilterCondition,
  FilterField,
  FilterOption,
  FilterSearch,
} from './lib/controls/filter-bar/filter-bar.types';

export { FilterChip, FilterChipSegment } from './lib/controls/filter-chip/filter-chip.component';

export { ToggleGroup } from './lib/controls/toggle-group/toggle-group.component';

export { NumberInput } from './lib/controls/number-input/number-input.component';

export { InputAddon } from './lib/controls/input-group/input-addon.component';

export { InputGroup } from './lib/controls/input-group/input-group.component';

export { RefreshableInput } from './lib/controls/refreshable-input/refreshable-input.component';

export { SearchInput } from './lib/controls/search-input/search-input.component';

export { Pips } from './lib/controls/pips/pips.component';

export { Segmented } from './lib/controls/segmented/segmented.component';

export { Select, type SelectOption } from './lib/controls/select/select.component';

export { TextArea } from './lib/controls/text-area/text-area.component';

export { TextInput } from './lib/controls/text-input/text-input.component';

export { ToggleButton } from './lib/controls/toggle-button/toggle-button.component';

// Dates
export { DateDisplay, DateFormat, type DateValue } from './lib/date/date.component';

// Feedback
export { EmptyState } from './lib/feedback/empty-state/empty-state.component';

export { EmptyStateDescription } from './lib/feedback/empty-state/empty-state-description.component';

export { EmptyStateHeader } from './lib/feedback/empty-state/empty-state-header.component';

export { EmptyStateMedia } from './lib/feedback/empty-state/empty-state-media.component';

export { EmptyStateTitle } from './lib/feedback/empty-state/empty-state-title.component';

export { Alert, AlertTone } from './lib/feedback/alert/alert.component';

export { AlertDescription } from './lib/feedback/alert/alert-description.component';

export { AlertTitle } from './lib/feedback/alert/alert-title.component';

export { Meter, MeterVariant } from './lib/feedback/meter/meter.component';

export { meterTone } from './lib/feedback/meter/meter-tone';

export { Skeleton, SkeletonKind, SkeletonWidth } from './lib/feedback/skeleton/skeleton.component';

export { ScreenOverlay } from './lib/feedback/screen-overlay/screen-overlay.component';

export { Toast, ToastEmphasis } from './lib/feedback/toast/toast.component';

export { FlashTone, ScreenFlash } from './lib/feedback/screen-flash/screen-flash.component';

// Focus
export { RovingFocus } from './lib/focus/roving-focus.directive';

export { RovingFocusItem } from './lib/focus/roving-focus-item.directive';

export { RovingOrientation } from './lib/focus/roving-keys';

// Forms (create flows; prefer inline editing)
export { AsyncForm } from './lib/forms/async-form/async-form.component';

export { FieldError } from './lib/forms/field/error/error.component';

export { Field } from './lib/forms/field/field.component';

export { FieldGroup } from './lib/forms/field-group/field-group.component';

export { FieldSet } from './lib/forms/field-set/field-set.component';

export { FieldHint } from './lib/forms/field/hint/hint.component';

export { Label } from './lib/forms/field/label/label.component';

// Icons (Lucide)
export { ActionIcon, ActionIconCost } from './lib/icon/action-icon.component';

export { Icon } from './lib/icon/icon.component';

export type { IconGlyph } from './lib/icon/icon-glyph';

// Inline edit
export { InlineEdit, type InlineEditOptions, InlineEditStatus } from './lib/inline-edit/inline-edit';

export { type InlineEditable, provideInlineEditable } from './lib/inline-edit/inline-editable';

export { InlineEditor } from './lib/inline-edit/inline-editor.directive';

export { InlineField } from './lib/inline-edit/inline-field/inline-field.component';

// Layout
export { Box, BoxWidth } from './lib/layout/box/box.component';

export { Disclosure, DisclosureVariant } from './lib/layout/disclosure/disclosure.component';

export { HoverCard } from './lib/layout/hover-card/hover-card.component';

export { HoverCardContent } from './lib/layout/hover-card/hover-card-content.directive';

export { Divider, DividerTone } from './lib/layout/divider/divider.component';

export { Card } from './lib/layout/card/card.component';

export { CardContent } from './lib/layout/card/card-content.component';

export { CardFooter } from './lib/layout/card/card-footer.component';

export { CardHeader } from './lib/layout/card/card-header.component';

export { Clamp, ClampLines } from './lib/layout/clamp/clamp.component';

export { FullTextTip } from './lib/text/full-text-tip/full-text-tip.directive';

export { Grid, GridAlign, GridColumns, GridMinItem, GridQuery } from './lib/layout/grid/grid.component';

export { Page } from './lib/layout/page/page.component';

export { Rail } from './lib/layout/rail/rail.component';

export { Responsive } from './lib/layout/responsive/responsive.component';

export { PageBody } from './lib/layout/page-body/page-body.component';

export { Drawer } from './lib/layout/drawer/drawer.component';

export { Modal } from './lib/layout/modal/modal.component';

export { DrawerWidth } from './lib/layout/drawer/drawer-width';

export { DRAWER_OPEN, DRAWER_PARAM } from './lib/layout/drawer/drawer-query';

export { PageHeader } from './lib/layout/page-header/page-header.component';

export { TableToolbar } from './lib/layout/table-toolbar/table-toolbar.component';

export { ToolbarFilters } from './lib/layout/table-toolbar/toolbar-filters.directive';

export { ToolbarView } from './lib/layout/table-toolbar/toolbar-view.directive';

export { CRUMB, type Crumb } from './lib/layout/page-header/route-crumbs';

export { SectionBody } from './lib/layout/section/section-body.directive';

export { Section } from './lib/layout/section/section.component';

export { DropdownGroup } from './lib/layout/dropdown/dropdown-group.component';

export { Dropdown, DropdownAlign } from './lib/layout/dropdown/dropdown.component';

export { HeaderCrumbs } from './lib/layout/header-crumbs/header-crumbs';

export { ShellWidth } from './lib/layout/shell-width/shell-width';

export { Shell } from './lib/layout/shell/shell.component';

export { Stack, StackAlign, StackDirection, StackJustify } from './lib/layout/stack/stack.component';

export { DEFAULT_SURFACE_PADDING, Surface } from './lib/layout/surface/surface.component';

// Lists
export { DescriptionItem } from './lib/list/description-item/description-item.component';

export { DescriptionList } from './lib/list/description-list/description-list.component';

export { List } from './lib/list/list/list.component';

export { ItemActions } from './lib/list/item/item-actions.component';

export { ItemContent } from './lib/list/item/item-content.component';

export { ItemMedia } from './lib/list/item/item-media.component';

export { ListItem } from './lib/list/list-item/list-item.component';

// Media
export { Avatar } from './lib/media/avatar/avatar.component';

export {
  AvatarDarkness,
  AvatarVignette,
  CharacterAvatar,
  type AvatarCue,
  type AvatarRing,
} from './lib/media/character-avatar/character-avatar.component';

export { ImageAspect, ImageDisplay, ImageFit, ImageLoading, ImageSize } from './lib/media/image/image.component';

// Text
export { Badge, BadgeTone, BadgeVariant } from './lib/text/badge/badge.component';

export { Diamond } from './lib/text/diamond/diamond.component';

export { Stat } from './lib/text/stat/stat.component';

export { Heading, HeadingLevel } from './lib/text/heading/heading.component';

export { Quote } from './lib/text/quote/quote.component';

export { LineBreak } from './lib/text/line-break/line-break.component';

export { Glyph } from './lib/text/glyph/glyph.component';

export { Gem, GemTone } from './lib/text/gem/gem.component';

export { FontWeight, TextVariant } from './lib/text/text.variants';

export { Text, TextElement } from './lib/text/text/text.component';

// Motion
export { frontierRouteTransitions, provideRouteTransitions } from './lib/motion/route-transitions';

// Theme
export { ColorMode, ModeChoice, Theme, ThemeChoice, ThemeFamily, THEMES } from './lib/theme/theme';

export type { ThemeEntry } from './lib/theme/theme';

export { ThemeStore } from './lib/theme/theme-store';

export { Container, DamageTone, Inset, Size, Space, Tone } from './lib/tokens';

export type { Padding } from './lib/tokens';

export { default as frontierMessages } from './i18n/en.json';

export { Distance } from './lib/locale/distance/distance.component';

export { injectTranslate } from './lib/locale/inject-translate';

export { DISTANCE_UNIT, LocaleFormat } from './lib/locale/locale-format';

export type { ListPart } from './lib/locale/locale-format';

export type { ComponentInputs } from './lib/testing/component-inputs';

// Not in the data entry: the app shell provides this token, and that entry would load its table libraries up front.
export { TableViewStore } from './lib/data/table-view/table-view-store';

export type { StoredDensity, StoredTableView } from './lib/data/table-view/table-view-store';

export { frontierMessageLoaders } from './message-loaders';
