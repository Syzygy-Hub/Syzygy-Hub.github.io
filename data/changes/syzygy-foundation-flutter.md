
### Added
- `StorageCodec<T>` with `StringStorageCodec`, `IntStorageCodec`, `DoubleStorageCodec`, `BoolStorageCodec`; `StorageKey.string`, `.integer`, `.decimal`, `.boolean`
- `SyzygyStorageError`
- `AnalyticsValue` (string, integer, decimal, boolean, list, object)
- WebSocket contract: `WebSocketProvider`, `WebSocketConnectionState`, `WebSocketMessage`, `WebSocketError`; `MockWebSocketProvider` in the testing library
- `SystemTimeProvider`

### Changed
- **Breaking:** storage is asynchronous and converts through the key's codec
- **Breaking:** analytics properties and traits are `Map<String, AnalyticsValue>`
- **Breaking:** `SyzygyFoundationError` is a `SyzygyError`; its subtypes are renamed
- **Breaking:** `Page` renamed to `SyzygyPage`
- `refresh()` documented as the canonical refresh and `refreshToken()` as the `bool` convenience

### Fixed
- `SyzygyID.generate()` uses `Random.secure()`
- `SyzygyVersion.current` is 3.5.0 (was 2.0.0) and is tested against `syzygy.yml`
- Equality of `NetworkRequest`, `NetworkResponse`, `AnalyticsEvent` and `SyzygyPage` compares bodies, headers, properties and items deeply
- README install line, contract descriptions and snippets

### Migration from 3.0.0

1. `Page` is now `SyzygyPage`.
   - Before: `Page<User>(items: users, totalCount: 2, pageNumber: 1, pageSize: 20)`
   - After: `SyzygyPage<User>(items: users, totalCount: 2, pageNumber: 1, pageSize: 20)`
2. Foundation errors are renamed: `NetworkError`, `AuthenticationError`, `NotFoundError`, `TimeoutError`, `CancelledError`, `UnknownError` become `FoundationNetworkError`, `FoundationAuthError`, `FoundationNotFoundError`, `FoundationTimeoutError`, `FoundationCancelledError`, `FoundationUnknownError`.
   - Before: `throw const NetworkError();`
   - After: `throw const FoundationNetworkError();`
3. `StorageKey` requires a codec.
   - Before: `const StorageKey<String>('token')`
   - After: `StorageKey.string('token')` or `const StorageKey('token', StringStorageCodec())`
4. `StorageProvider` methods return futures. Implementations persist `key.encode(value)` and read with `key.decode(stored)`.
   - Before: `final token = storage.get(key); storage.set('abc', key);`
   - After: `final token = await storage.get(key); await storage.set('abc', key);`
5. `MockStorageProvider.storage` holds encoded strings.
   - Before: `expect(storage.storage['count'], 1);`
   - After: `expect(storage.storage['count'], '1');`
6. Analytics values are typed; null is not allowed (omit the key). Affects `AnalyticsEvent.properties`, `AnalyticsProvider.identify` and `SpyAnalyticsProvider`.
   - Before: `identify('u1', {'plan': 'pro', 'age': 30})`
   - After: `identify('u1', {'plan': const AnalyticsValue.string('pro'), 'age': const AnalyticsValue.integer(30)})`
7. Equality is now by content.
   - Before: two responses with the same status code and headers map but different `data` were equal
   - After: they are equal only if `data` holds the same bytes too
8. The WebSocket contract now lives in Foundation. Code with its own `WebSocketProvider` or `WebSocketConnectionState` should drop them and use these.
   - Before: `await socket.sendBytes(data);`
   - After: `await socket.sendBinary(data);`
9. Sending while not connected, or connecting after `dispose()`, fails with `WebSocketError`.
   - Before: `on StateError catch (e)`
   - After: `on WebSocketError catch (e)`

