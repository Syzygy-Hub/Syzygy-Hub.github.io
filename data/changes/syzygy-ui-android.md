
### Changed (Breaking)

Recompile your app: most composable signatures changed.

- **Brand colors.** All themes use Syzygy's shared color tokens (primary is now purple `#5B52C4`, dark `#ADA7F0`). To keep other colors, pass `lightTheme` / `darkTheme` with `colors.copy(...)`.
- **Components apply the Syzygy theme to Material.** A surrounding `MaterialTheme` of your own no longer restyles them; customise through `SyzygyTheme` instead.
- **The theme follows the system.** `SyzygyThemeProvider()` is now light or dark with the device; it was always light. Pass `theme = SyzygyTheme.default` to keep light.
- **`Colors` extensions** (`success`, `warning`, `primaryMuted`, ...) return the active theme's values, not values derived from your `ColorScheme`.
- **Removed components:**

  | Removed | Use instead |
  |---|---|
  | `LoadingButton(label, isLoading, onClick)` | `PrimaryButton(text, onClick, isLoading = ...)` |
  | `ButtonGroup(options, selection, onSelectionChange, multiSelect)` | `SegmentedControl(options, selection, ...)` or, for several, `SegmentedControl(options, selections, onSelectionsChange, ...)`. Both take items, not indices |
  | `RatingInput(rating, onRatingChange)` | `StarRatingView(rating, onRatingChanged = ...)` |
  | `ShimmerView()` | `SkeletonView()` |
  | `BottomNavigationBar(...)` | `FloatingTabBar(..., showLabels = false)` |
  | `CollapsibleView(title, initiallyExpanded = true) { ... }` | `Accordion(listOf(AccordionSection(title) { ... }), initiallyOpenIndices = setOf(0))` |
  | `SearchableDropdown(label, selection, ...)` | `Dropdown(label, selection, ..., searchable = true)` |

- **`SkeletonView`**: `modifier` is now the first parameter; `width` and `height` are optional.
- **`NetworkStatusBanner`**: `manualOverride` is renamed `isOnline` (same meaning as before: `false` shows the banner).
- **`PagerView`**: `pageContent` is now the last parameter.
- **New parameters before `theme`** in `PrimaryButton`, `Avatar`, `LazyImageView`, `Dropdown` and `FloatingTabBar`: positional callers must use names.
- **`LazyImageView`** is decorative unless you pass `contentDescription` (it used to announce "Image").
- **`PhoneInput`** keeps a leading "+" and caps at 15 digits; `onFormattedChange` sends an empty string when cleared.
- **Foundation dependency removed.** It was not used. If your app relied on getting `syzygy-foundation-android` through this library, add it yourself.
- **Manifest**: the library now declares `ACCESS_NETWORK_STATE`. The template resources it shipped (`app_name`, `purple_*`, `teal_*`, `Theme.SyzygyUi`, launcher icons) are gone.

### Added

- `lightTheme` and `darkTheme` on `SyzygyThemeProvider` for your own themes that still follow the system.
- `SyzygyStrings`: every built-in text can be overridden.
- `parseCurrencyInput`, `currencyFractionDigits`, `sanitizePhoneNumber`, `sanitizeOneTimeCode`.
- Behaviour, accessibility and light/dark snapshot tests.

### Fixed

- Theme overrides now reach Material controls, dialogs and sheets.
- Currency input: decimals and trailing zeros can be typed, digits no longer reorder, "12,50" is 12.5, clearing reports no value.
- One-time code: SMS autofill, pasting fills all boxes, backspace and clearing work.
- Network banner shows offline when the app starts offline.
- Dialogs are centered on screen with the theme's translucent scrim.
- A side menu that starts open is no longer dismissed at once.
- Search does not report the same text twice.
- Date and time fields no longer look disabled.
- Accessibility: roles and states for selection controls, 48dp touch targets, large text no longer clipped in avatars, no shimmer when animations are off.


