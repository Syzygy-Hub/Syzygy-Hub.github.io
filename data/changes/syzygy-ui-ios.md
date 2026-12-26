
### Changed — BREAKING

- **Brand colours.** Every theme and `UIColorToken` now reads one generated token file. Primary is `#5B52C4` (light) and `#ADA7F0` (dark), not `#0066FF`/`#3D8BFF`; most other colours changed too. *Migration:* to keep your own colours, pass `lightTheme:` and `darkTheme:` to `SyzygyThemeProvider`.
- **`.default` follows the system.** Without a theme, or with `.default`, components use `.light` or `.dark`. `SyzygyColors.dark` and `.highContrast` values changed. *Migration:* use `.light` where you relied on a fixed light theme.
- **`CurrencyInput`** takes `Binding<Double?>` (`nil` when empty). `symbol` now defaults to the currency's symbol in the locale, not `"$"`, and fraction digits follow the currency. *Migration:* make your state `Double?`; pass `currencyCode:` if it is not the locale's currency.
- **`PhoneInput.digits`** may start with `+` and holds up to 15 digits (was 10).
- **Merged components.** *Migration:*
  - `LoadingButton(label: t, isLoading: l, action: a)` → `PrimaryButton(t, isLoading: l, action: a)`
  - `ButtonGroup(options: o, selection: $s)` → `SegmentedControl(options: o, selection: $s, title: { $0 })`; multi-select → `SegmentedControl(options: o, selections: $set, title: { $0 })`
  - `CollapsibleView(title: t) { … }` → `Accordion(sections: [AccordionSection(id: t, title: t) { … }])`; `initiallyExpanded: true` → `initiallyExpanded: [t]`
  - `ShimmerView()` → `SkeletonView(height: nil)`; `ShimmerView(cornerRadius: r)` → `SkeletonView(shape: .rectangle(cornerRadius: r), height: nil)`
  - `RatingInput(rating: $n, onChange: f)` → `StarRatingView(rating: $n, onRatingChanged: f)`
  - `SearchableDropdown(label:selection:options:optionTitle:)` → `Dropdown(label:selection:options:searchable: true, optionTitle:)`
  - `BottomNavigationBar(items:selection:)` → `FloatingTabBar(items:selection:showsLabels: false)`
- **`.bottomSheet` and `.actionSheet`** use the system sheet: swipe to dismiss, system dimming.
- **`.modal`, `.confirmDialog` and `.sideMenu`** cover the whole screen, not only the view they are attached to (iOS).
- **Optional parameters instead of fixed English or token defaults:** `SearchInput.placeholder`, `TagInput.placeholder`, `ErrorStateView.retryTitle`, `confirmDialog` labels, `PageControl` colours and `AdaptiveStack.spacing` are now optional. `SkeletonView.height` is optional and `.rectangle(cornerRadius:)` defaults to the theme radius.
- **Foundation dependency removed.** It was never used. *Migration:* add `syzygy-foundation-ios` yourself if you imported it through this package.

### Added

- `SyzygyThemeProvider(lightTheme:darkTheme:)` for your own light and dark themes, switching with the system.
- `SyzygyTheme.light`; `SyzygyColors.light`; theme and colour properties can be changed on a copy.
- `SyzygyStrings` (`theme.strings`) to override all built-in text.
- `CurrencyParser`, `PhoneNumberParser` and `OneTimeCode`.
- `LazyImageView(accessibilityLabel:isDecorative:)`.

### Fixed

- Currency: decimals can be typed, typing is never reformatted, clearing reports empty, outside changes update the field.
- Phone: no cut at 10 digits, clearing reports empty, and no keys lost to reformatting (the number is grouped when the field loses focus, not while typing).
- One-time code: system autofill, paste into all boxes, backspace, clearing.
- Snackbar and tooltip are readable in dark mode; disabled and loading buttons are readable.
- The theme reaches every component, including page dots, shadows, scrims and placeholders.
- `FlowLayout` no longer overlaps the content below it; `KeyboardAvoidingScrollView` no longer leaves a second keyboard-sized gap; the country picker is no longer squeezed into the field.
- Search no longer repeats a request after clearing; `LazyImageView` loads again after a URL change and shows a fallback for no URL.
- Accessibility: labels, values, selected states and actions; 44 pt touch targets; Reduce Motion; large text.


