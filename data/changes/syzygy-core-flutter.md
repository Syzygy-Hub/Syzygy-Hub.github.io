
### Added
- `SyzygyCore.version`
- `DeepLinkParser(ignoredHosts:)`
- `SyzygyContainer.resetRegistrations()`
- `AppLifecycleTracker(initialState:)`
- `RegexValidator.fromSource(String)`
- Foundation's `ValidationResultX` (`isValid`, `messages`) is re-exported
- `EventBus` handlers may be asynchronous; their errors reach `onHandlerError`

### Changed
- **Breaking:** requires `syzygy_foundation_flutter` ^3.5.0
- **Breaking:** `Container`, `Router`, `Route` and `AppLifecycleState` are renamed with a `Syzygy` prefix
- **Breaking:** custom-scheme deep link hosts are now the first path segment
- **Breaking:** registering a type again replaces it instead of throwing
- **Breaking:** a singleton is built with the container that registered it, not the root
- **Breaking:** `LogDestination.write` takes a required, non-null `timestamp`; every log entry now has one
- **Breaking:** `RegexValidator` must match the whole value and `RegexValidator.pattern` is nullable
- **Breaking:** `RequiredValidator` rejects blank strings
- **Breaking:** length validators count Unicode code points
- **Breaking:** `EmailValidator` rejects addresses over 254 characters, strict or not
- Without `onHandlerError`, `EventBus` errors are written to a `ConsoleLogDestination`

### Fixed
- Deep links: percent-decoding, and query and fragment on URLs without a scheme
- A failed asynchronous singleton or scoped factory is no longer cached
- A factory may resolve a parent's registration of the same type without a false circular-dependency error
- A scoped instance is no longer reused after its type is registered again
- `Throttler` no longer runs a call made from inside its own action
- `EventBus` no longer delivers an event after the subscription is cancelled
- `StateStore.select` no longer emits an unchanged value on the first dispatch
- README module descriptions and usage snippets

### Migration from 3.0.0

1. Renamed types.
   - Before: `Container`, `Router`, `Route`, `AppLifecycleState`
   - After: `SyzygyContainer`, `SyzygyRouter`, `SyzygyRoute`, `SyzygyAppLifecycleState`
2. Custom-scheme hosts are matched. To keep the old result, ignore the host.
   - Before: `DeepLinkParser()` matched `myapp://host/user/42` with `/user/:id`
   - After: `DeepLinkParser(ignoredHosts: ['host'])`, or register `/host/user/:id`
3. Registering twice no longer throws.
   - Before: a second `register<T>` threw `StateError`
   - After: it replaces the registration and drops the cached instance
4. A singleton factory receives the registering container.
   - Before: a singleton registered in a child could only resolve the root's registrations
   - After: it resolves the child's and its parents' registrations
5. `LogDestination` implementations receive a non-null timestamp.
   - Before: `SyzygyTimestamp? timestamp,`
   - After: `required SyzygyTimestamp timestamp,`
6. Regex rules are full matches.
   - Before: `RegexValidator(RegExp(r'\d+'))` accepted `a1`
   - After: it rejects `a1`; use `RegExp(r'.*\d+.*')` to search inside a value
7. Blank input no longer satisfies `RequiredValidator`.
   - Before: `RequiredValidator().validate('  ')` was `Valid`
   - After: it is `Invalid`

