
### Changed — BREAKING

| Change | Migration |
|---|---|
| Colors now come from the shared Syzygy tokens; `primary` is brand purple (`#5B52C4` light, `#ADA7F0` dark) | For your own colors, pass `lightTheme` / `darkTheme` to `SyzygyThemeProvider` |
| `AppColorsLight` and `AppColorsDark` removed | `AppColors.light.x` / `AppColors.dark.x`, or `SyzygyTheme.*.colors.x` |
| `SyzygyThemeProvider.theme` is nullable and defaults to following the system (was always light) | Pass `theme: SyzygyTheme.defaultTheme` to stay light |
| The provider applies Material `ThemeData` to its subtree; components use `theme.typography` instead of the app's `textTheme` | Change `typography` or colors on the Syzygy theme |
| `setTheme` takes `SyzygyTheme?` | No change for existing calls |
| `LoadingButton` removed | `PrimaryButton(isLoading: ...)` |
| `ShimmerView` removed | `SkeletonView(height: ...)` |
| `ButtonGroup` removed | `SegmentedControl` for one choice, `SegmentedControl.multiSelect` for several; selections are option values, not indexes |
| `CollapsibleView` removed | `Accordion(sections: [AccordionSection(title: ..., child: ...)])`; for `initiallyExpanded: true` add `initiallyOpenIndexes: {0}` |
| `SearchableDropdown` removed | `Dropdown(searchable: true, ...)` |
| `Dropdown.value` is nullable | No change for existing calls |
| `RatingInput` removed | `StarRatingView(onRatingChanged: ...)` |
| `BottomNavigationBar` removed | `FloatingTabBar(showLabels: false, onSelectionChange: ...)` |
| `CurrencyInput.onChanged` is `ValueChanged<double?>`; null when empty | Handle null |
| `CurrencyInput.decimalDigits` is nullable | Omit for the default, or set `currencyCode` |
| `PhoneNumberValue` needs `e164`; `raw` keeps a typed leading `+`; `formatted` is empty when the field is | Use `e164` for storage |
| `OTPInput` is one text field drawn as boxes | Widget tests find one `TextField` |
| `AppFloatingActionButton.semanticLabel` is required | Pass a label |
| Label parameters (`confirmLabel`, `cancelLabel`, `retryLabel`, `message` on `NetworkStatusBanner`, `hintText` on searches, `semanticLabel` on `AppBackButton`) are nullable and default to `SyzygyStrings` | No change unless you read them |
| `PagerView` is a `StatefulWidget` | No change |
| Buttons have a minimum height instead of a fixed one | No change |
| `syzygy_foundation_flutter` is no longer a dependency (it was unused) | Add it to your own `pubspec.yaml` if you import it |

### Added

- System light/dark and high-contrast following, `lightTheme` / `darkTheme` / `highContrastTheme`
- `SyzygyStrings` to replace every built-in string
- `SyzygyColors.copyWith`, `AppColors.highContrast`, `AppTheme.highContrast()`
- `parseCurrencyInput`, `normalizePhoneNumber`, `sanitizeOneTimeCode`, `currencyFractionDigits`, `decimalSeparatorForLocale`
- `value` on `CurrencyInput` and `PhoneInput`; `PagerView.initialPage`
- Behavior, accessibility and golden tests

### Fixed

- Currency: "12,50" no longer becomes 1250, decimals can be typed, clearing reports empty
- Phone: up to 15 digits and a leading "+" are kept
- One-time code: autofill, paste, backspace and clearing
- Dialogs, sheets and snackbars are themed; the scrim uses the theme's opacity
- Snackbar and tooltip are readable in dark mode; disabled labels are readable
- `SearchInput` no longer repeats a search; `LazyImageView` resets for a new URL
- Accessibility labels, values and actions, 48dp touch targets, reduced motion and large text
- `AvatarGroup` no longer clips its avatars


