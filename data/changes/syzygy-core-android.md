
### Added
- `lifecycle-android` artifact: `AppLifecycleTracker.bindToProcessLifecycle()` connects a tracker to `ProcessLifecycleOwner`
- `Container.dispose()`
- `EventBus.subscribe(handler)` returning a `SubscriptionToken`, and an `onHandlerError` hook
- `Debouncer.cancel()` and `StateStore.dispose()`
- `DeepLinkParser(ignoredHosts)`
- `AppLifecycleTracker(initialState)`
- `CoreVersion.current`, tested against `syzygy.yml`

### Changed
- **Breaking:** deep link patterns use `:name`; `{name}` throws `IllegalArgumentException`
- **Breaking:** in custom scheme URLs the authority is the first path segment (it was dropped)
- **Breaking:** `scoped` instances belong to the container that resolves them, also when the parent registered the type; scoped and transient factories receive that container
- **Breaking:** `EventBus.publish` returns nothing, and the `Flow` form of `subscribe` is now `events()`
- **Breaking:** `LogDestination.write` takes a non-null `timestamp`; `Logger.log` fills it in by default
- **Breaking:** `ConfigKey` and `FeatureFlag` record their value type; reading a mismatched value throws
- **Breaking:** `RegexValidator.pattern` is a `String`; a `String` pattern can be passed directly
- **Breaking:** Kotlin 2.2 or later is required
- Email validation accepts any `something@domain.tld` without whitespace, up to 254 code points; `strict` adds the local-part and dot checks
- Length validators count Unicode code points
- Foundation dependency updated to 3.5.0

### Fixed
- Concurrent resolves of one type no longer report a false circular dependency
- Real cycles are found across dispatcher changes and between concurrent resolutions instead of hanging
- A factory that fails or is cancelled no longer leaves a hanging entry or cancels other callers
- Registering a type again now drops the cached instance
- Deep links ignore the query, fragment and trailing slash, and are percent-decoded; the old pattern regex failed on Android devices
- `Router` stack operations are safe across threads
- `Throttler` drops calls within the interval instead of queueing them behind a slow action
- The event bus no longer drops events when a subscriber is slow
- Storing `null` in `ConfigRegistry` or the feature flag provider no longer throws
- Concurrent lifecycle transitions to one state notify once

### Migration from 3.0.0

**Deep links**

```kotlin
// Before
parser.register("/user/{id}") { route(it) } // matched myapp://host/user/42
// After
val parser = DeepLinkParser(ignoredHosts = listOf("host"))
parser.register("/user/:id") { route(it) }
```

**Scoped types.** A child no longer shares the parent's scoped instance. Use `Lifetime.SINGLETON` for one shared instance.

**Events**

```kotlin
// Before
bus.subscribe<UserEvent>().collect { handle(it) }
// After
bus.events<UserEvent>().collect { handle(it) }
// or
val token = bus.subscribe<UserEvent> { handle(it) }
```

**Log destinations** change `timestamp: SyzygyTimestamp?` to `timestamp: SyzygyTimestamp`.

**Config keys and flags** are written as before. Code that generically creates them needs a `reified` type parameter.

**Lifecycle wiring** that only handled `onStart`, `onPause` and `onStop` stayed `INACTIVE` after a pause and resume. Handle `onResume`, or use `lifecycle-android`.

**JitPack coordinates.** With two modules, `com.github.Syzygy-Hub:syzygy-core-android` now includes the Android library. JVM projects use `com.github.Syzygy-Hub.syzygy-core-android:syzygy-core-android`.


