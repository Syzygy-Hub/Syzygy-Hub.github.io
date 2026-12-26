
### Added
- `createEventChannel<T>(name)` and `EventChannel<T>` for typed publish/subscribe
- `DeepLinkParser` option `ignoredHosts` (`DeepLinkParserOptions`)
- `SYZYGY_CORE_VERSION`
- `AppLifecycleTracker` accepts an initial state; `Logger` accepts a `TimeProvider`

### Changed
- Deep links, DI lifetimes, throttling, validators, config defaults and logging behave as listed under "Migration from 3.0.0"
- Foundation dependency is now `^3.5.0`

### Fixed
- DI: a child container no longer leaks its overrides into a parent singleton; re-registering drops cached scoped instances; a rejected async factory is no longer cached
- EventBus: no delivery after `cancel()` or `dispose()`; a repeated `cancel()` no longer removes other subscribers; subscribing the same function twice gives two subscriptions; rejected async handlers are reported
- StateStore: a dispatch from inside a listener no longer delivers states out of order or twice; a throwing listener no longer stops the others
- Throttler no longer runs a dropped call later
- DeepLinkParser percent-decodes segments
- `RegexValidator` with a `g` or `y` flag no longer alternates between results
- Config and feature flags with a null or undefined default accept values
- Unknown `AppState` change values are ignored instead of being treated as Active

### Migration from 3.0.0
- **Deep links:** http/https hosts are now dropped, so patterns for web links must not include the host. A custom-scheme host is still the first path segment (`myapp://host/user/42` matches `/host/user/:id`); pass it in `ignoredHosts` to leave it out. Parameters are now percent-decoded.
- **DI:** singletons are built with the container that registered them, not the one that resolves them. Use a scoped lifetime for dependencies that children override.
- **EventBus:** events already published are not delivered to a subscription cancelled before they run. With no `onHandlerError`, errors are logged through `ConsoleLogDestination`.
- **StateStore:** a dispatch made inside a listener is delivered after the current notification; listeners added during a notification start with the next dispatch.
- **Throttler:** the constructor is now `(intervalMs, clock?)`; the `scheduler` parameter and `cancel()` are removed, as nothing is ever pending.
- **Config:** `new ConfigRegistry()` now defaults to `production` (was `debug`). Arrays and objects are different types.
- **Logging:** `LogDestination.write()` always receives a timestamp, and `ConsoleLogDestination.write()` requires one.
- **Validation:** `RegexValidator` must match the whole value and ignores `g`, `y` and `m`; length validators count code points; `EmailValidator` rejects more than 254 characters in every mode.

