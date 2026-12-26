
### Added
- `StorageCodec<T>` with built-in `string`, `int`, `long`, `double` and `boolean` codecs, and `StorageKey` factories of the same names
- `SyzygyStorageError` — `SyzygyError` for `decoding_failed` / `encoding_failed`
- `AnalyticsValue` — one value type for event properties and identify traits
- `WebSocketProvider`, `WebSocketConnectionState` and `WebSocketMessage` contracts, and `MockWebSocketProvider`
- `WebSocketError` — `SyzygyError` (`network_unavailable`) for sending while not connected or connecting after `dispose()`
- `SystemTimeProvider`

### Changed
- **Breaking:** `StorageProvider` operations are `suspend` functions and take no converter arguments
- **Breaking:** `StorageKey` requires a `StorageCodec`, requires a non-null type argument, is no longer a `data class`, and is identified by `identifier` alone
- **Breaking:** analytics properties and traits are `Map<String, AnalyticsValue>`
- `SyzygyFoundationError` conforms to `SyzygyError` (`code`, `message`, `severity`, `underlyingError`)
- The `syzygy-foundation-android-testing` POM declares its dependencies (Foundation and `kotlinx-coroutines-core`)
- `AuthProvider.refresh()` documented as the canonical refresh method; `refreshToken()` as its `Boolean` convenience

### Fixed
- `SyzygyVersion.current` reported `2.0.0`; a test now checks it against `syzygy.yml`
- README snippets compile, and the testing-support dependency line names the real artifact

### Migration from 3.0.0

**Storage keys** carry their conversion.

```kotlin
// Before
val key = StorageKey<Int>("launches")
// After
val key = StorageKey.int("launches")            // built-in types
val custom = StorageKey("origin", PointCodec)   // other types: your StorageCodec<Point>
```

**Storage calls** suspend and take no lambdas.

```kotlin
// Before
storage.set(3, key) { it.toString() }
val count = storage.get(key) { it.toInt() }
// After (inside a coroutine)
storage.set(3, key)
val count = storage.get(key)
```

**`StorageProvider` implementations** must change signatures, return `key.defaultValue` for a missing value, and convert with `key.encode` / `key.decode`.

```kotlin
// Before
override fun <T : Any> get(key: StorageKey<T>, deserializer: (String) -> T): T? =
    prefs.getString(key.identifier, null)?.let(deserializer)
// After
override suspend fun <T : Any> get(key: StorageKey<T>): T? =
    prefs.getString(key.identifier, null)?.let(key::decode) ?: key.defaultValue
```

**`StorageKey.copy()` and destructuring** are gone.

```kotlin
// Before
val other = key.copy(identifier = "other")
// After
val other = StorageKey.int("other")
```

**Analytics values** are typed.

```kotlin
// Before
AnalyticsEvent("purchase", mapOf("total" to "9.5"))
analytics.identify("user-123", mapOf("plan" to "pro"))
// After
AnalyticsEvent("purchase", mapOf("total" to AnalyticsValue.of(9.5)))
analytics.identify("user-123", mapOf("plan" to AnalyticsValue.of("pro")))
```

**WebSocket** types move to Foundation; text and binary frames share one stream, which now completes only on `dispose()` (not `disconnect()`), and failures throw `WebSocketError` instead of `IllegalStateException`.

```kotlin
// Before (com.syzygy.services.websocket)
val state: WebSocketConnectionState = socket.connectionState
socket.messages.collect { text -> }
socket.binaryMessages.collect { bytes -> }
// After (com.syzygyhub.foundation.contracts.websocket)
val state: WebSocketConnectionState = socket.connectionState.value
socket.messages.collect { message ->
    when (message) {
        is WebSocketMessage.Text -> message.text
        is WebSocketMessage.Binary -> message.data
    }
}
```


