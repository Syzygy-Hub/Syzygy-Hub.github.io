
### Added
- `AnalyticsValue` — string, integer, decimal, boolean, list or object, used for event properties and identify traits.
- WebSocket contract: `WebSocketProvider`, `WebSocketConnectionState`, `WebSocketMessage`, `WebSocketError`, with `connectionStates()` to observe state, `dispose()`, and a `binaryMessages()` convenience. Message and state streams finish only on `dispose()`.
- `SystemTimeProvider`.
- `SyzygyStorageError` (`decoding_failed`, `encoding_failed`).
- `MockWebSocketProvider` in `SyzygyFoundationTesting`.

### Changed
- **Breaking:** `StorageProvider` is `async throws`; `StorageKey<T>` requires `T: Codable & Sendable`.
- **Breaking:** analytics properties and traits are `[String: AnalyticsValue]`.
- **Breaking:** `ValidationRule` has an associated `Value` type.
- **Breaking:** `SyzygyID` and `SyzygyErrorCode` encode as plain strings.
- **Breaking:** `SyzygyFoundationError` conforms to `SyzygyError`.
- **Breaking:** `MockStorageProvider.storage` is `[String: String]` of encoded JSON.
- `refresh()` documented as the canonical refresh method, `refreshToken()` as its `Bool` convenience.

### Fixed
- Manifest, `SyzygyVersion.current` and README report 3.5.0; a test now checks the constant against `syzygy.yml`.
- `MockStorageProvider` returns the key's `defaultValue` for a missing key, and reports corrupt or unencodable values instead of hiding them.
- README snippets compile against the current API.

### Migration from 3.0.0

1. **Storage calls are asynchronous and can fail.**
   ```swift
   // Before
   storage.set(5, for: key)
   let value = storage.get(key)
   // After
   try await storage.set(5, for: key)
   let value = try await storage.get(key)
   ```
2. **Storage conformances** must be `async throws`, return `key.defaultValue` for a missing key, and throw `SyzygyStorageError` on conversion failure.
   ```swift
   // Before
   func get<T: Codable & Sendable>(_ key: StorageKey<T>) -> T?
   func remove<T: Sendable>(_ key: StorageKey<T>)
   // After
   func get<T: Codable & Sendable>(_ key: StorageKey<T>) async throws -> T?
   func remove<T: Codable & Sendable>(_ key: StorageKey<T>) async throws
   ```
3. **Analytics values are typed.** Literals convert automatically; wrap variables.
   ```swift
   // Before
   func identify(userId: String, traits: [String: String])
   analytics.identify(userId: id, traits: ["plan": plan])
   let properties: [String: String] = event.properties
   // After
   func identify(userId: String, traits: [String: AnalyticsValue])
   analytics.identify(userId: id, traits: ["plan": .string(plan)])
   let properties: [String: AnalyticsValue] = event.properties
   // An existing dictionary: strings.mapValues { AnalyticsValue.string($0) }
   ```
4. **Validation rules are typed.** Use `any ValidationRule<String>` instead of `any ValidationRule`.
   ```swift
   // Before
   func validate<T>(_ value: T) -> ValidationResult
   // After (Value == String)
   func validate(_ value: String) -> ValidationResult
   ```
5. **IDs and error codes encode as strings.** Data persisted by 3.0.0 in the old shape will not decode; convert it first.
   ```text
   Before: {"rawValue":"abc"}
   After:  "abc"
   ```
6. **`SyzygyFoundationError` conforms to `SyzygyError`.** A `catch` for `any SyzygyError` now also matches it, so order specific catches first.
   ```swift
   // Before
   let text = error.errorDescription
   // After (errorDescription still works)
   let text = error.message
   ```
7. **Mock storage holds strings.**
   ```swift
   // Before
   let raw: Any? = mock.storage["key"]
   // After
   let raw: String? = mock.storage["key"]
   ```
8. **WebSocket types moved to Foundation.** Remove local declarations of `WebSocketProvider` and related types; conformances add `connectionStates()` and `dispose() async`, and no longer finish `messages()` streams on `disconnect()`.
   ```swift
   // Before: the loop ended on disconnect()
   // After: it ends on dispose(); cancel the consuming task to stop earlier
   for await message in await socket.messages() { handle(message) }
   ```

