
### Added
- `SyzygyCoreVersion.current`
- `Container.dispose()`, `StateStore.dispose()`, `Debouncer.cancel()`
- `EventBus(onHandlerError:)`; handlers may be `async` and may throw
- `DeepLinkParser(ignoredHosts:)`
- `AppLifecycleTracker(initialState:)`
- `ConfigError` and `FeatureFlagError`

### Changed
- Requires Foundation 3.5.0
- Deep links: a custom-scheme authority is the first path segment, `http`/`https` hosts are dropped, and each segment is percent-decoded
- `ConfigRegistry.get(_:)` and `FeatureFlagProvider.value(for:)` throw on a type mismatch
- A scoped type registered in a parent now gets one instance per child container
- A singleton's factory receives the container that registered it
- `EventBus` delivers each subscriber's events one at a time, in publish order
- `AppLifecycleTracker` starts `.active` (not `.inactive`) and ignores transitions to the current state
- `AppLifecycleTracker.fromNotificationCenter(_:)` is `@MainActor`, reads the initial state from `UIApplication`, and is unavailable in app extensions
- `EmailValidator` rejects whitespace and addresses over 254 code points, also without `strict`
- `RegexValidator` must match the whole value; an invalid pattern gives an invalid result
- `MinLengthValidator` and `MaxLengthValidator` count Unicode code points
- Validators conform to Foundation's `ValidationRule`
- `Logger` stamps entries that have no timestamp

### Fixed
- Concurrent resolves of a singleton failed with a false `circularDependency`
- Types with the same name in different modules or scopes shared one registration
- A `RouteGuard` that read the router deadlocked
- A `StateStore` observer could end on a stale state
- The event bus could deliver out of order, or after `cancel()`
- A lifecycle observer was notified when the state had not changed
- Diagnostics were written with `print` outside the console destination

### Migration from 3.0.0
- Add `try` to `ConfigRegistry.get(_:)` and `FeatureFlagProvider.value(for:)`; mark custom providers' `value(for:)` as `throws` if they can fail
- Replace `FieldValidator` with `ValidationRule` (from `SyzygyFoundation`). `validate(_:)` no longer accepts other types, so the "Type mismatch" result is gone
- `RegexValidator` patterns that relied on a partial match need `.*` around them
- Call `fromNotificationCenter()` on the main actor (`await` it from other contexts)
- Deep links: patterns for `http`/`https` URLs must no longer include the host; for custom schemes include it or pass it in `ignoredHosts`
- A scoped instance is no longer shared between a parent and its children; use `.singleton` for that


