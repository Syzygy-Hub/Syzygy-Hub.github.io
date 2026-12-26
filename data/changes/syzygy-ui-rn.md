
### Changed — BREAKING

- **Colours** now come from the shared Syzygy token file (brand purple). `defaultTheme`, `darkTheme`, `highContrastTheme`, `lightColors`, `darkColors` and `getColors()` all have new values. To keep a colour, override it with `copyWith`.
- **The provider follows the system light/dark setting** when no `theme` is given, and so do components used without a provider. To stay light, pass `theme={defaultTheme}`.
- **`theme` on `SyzygyThemeProvider` is now live**: changing the prop changes the theme. `setTheme(null)` undoes an earlier `setTheme`.
- **`syzygy-foundation-rn` is no longer a dependency** (it was never imported). If your app imports it, add it to your own `package.json`.
- **Removed components** (merged into near-duplicates):

  | Removed | Use instead |
  |---|---|
  | `LoadingButton label isLoading` | `PrimaryButton title loading` |
  | `RatingInput rating onRatingChange` | `StarRatingView rating onRatingChanged` |
  | `ShimmerView style` | `SkeletonView style` |
  | `CollapsibleView title initiallyExpanded` | `Accordion sections={[{ key, title, content }]} initiallyOpenKeys={[key]}` |
  | `BottomNavigationBar` | `FloatingTabBar showLabels={false}` |
  | `SearchableDropdown` | `Dropdown searchable` |
  | `ButtonGroup options selectedIndices onSelectionChange` | `SegmentedControl options selection onSelectionChange optionTitle` |
  | `ButtonGroup multiSelect` | `SegmentedControl multiSelect`, with `selection` an array of options (not indices) |

- **`CurrencyInput`** keeps what is typed, limits fraction digits to the currency's and reports `null` when empty.
- **`PhoneInput`** keeps one leading "+" and at most 15 digits. `formatted` is `""` when empty, and no dial code is added to a number starting with "+".
- **`OTPInput`** is one text field drawn as boxes (system autofill and paste). `code` is digits only.
- **`SearchInput.onSearchTextChanged`** runs only when the text changes (not on mount with empty text) and receives an `AbortSignal` as a second argument.
- **`DatePickerField` / `TimePickerField`** no longer toggle an "open" state by themselves; pass `isOpen` while your picker shows. `onDateChange` / `onTimeChange` are optional and deprecated.
- **`LazyImageView`** is hidden from screen readers unless it has an `accessibilityLabel`.
- **`PagerView`** sizes every child to the pager's width.
- **`Tooltip`** stays for `durationMs` (2500) or until tapped, instead of closing on release.
- **Touch targets** are at least 44pt on iOS and 48dp elsewhere, so some rows and chips are taller.
- Screen-reader progress values are 0–100.

### Added

- `lightTheme` and `darkTheme` provider props: your own themes, still switching with the system.
- `copyWith(theme, overrides)`, `scrimColor`, `strings` provider prop, `SyzygyStrings`, `defaultStrings`, `useSyzygyStrings()`.
- `parseCurrencyInput`, `currencyFractionDigits`, `sanitizePhoneNumber`, `sanitizeOneTimeCode`.
- `SegmentedControl multiSelect`, `Dropdown searchable`, `FloatingTabBar showLabels`, `PagerView initialPage`, `BottomSheet scrollable`, `SliderInput step` / `formatValue`, `PageControl onPageChange`.

### Fixed

- Slider did not move.
- Dialogs were drawn at 40% opacity; sheets and menus covered the screen in solid black.
- Disabled button labels were invisible; snackbar action was hard to read.
- Currency input lost decimals and reformatted while typing.
- Search repeated requests when the parent re-rendered; a snackbar could stay up for the same reason.
- Image stayed failed after its URL changed (and had no size on React Native 0.85+).
- Circular progress ignored its value; pager ignored its start page.
- Accessibility labels, roles, values and actions; reduced motion; large text in fixed heights.

### Security

- Development dependencies updated to React Native 0.87; `npm audit` reports no vulnerabilities (shell-quote, compression, joi, terser, fast-xml-parser).


