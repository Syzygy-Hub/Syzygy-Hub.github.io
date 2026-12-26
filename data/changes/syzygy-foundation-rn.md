
### Added
- WebSocket contract: `WebSocketProvider`, `WebSocketConnectionState`, `WebSocketMessage`, `MessageHandler`, `StateChangeHandler`, `WebSocketError`, and `MockWebSocketProvider` in the testing module.
- `StorageCodec<T>`, `jsonStorageCodec`, `stringStorageCodec`, `encodeStorageValue`, `decodeStorageValue`, `SyzygyStorageError`, and `MockStorageProvider.setRaw`.
- `AnalyticsValue`, `AnalyticsProperties`, `analyticsValuesEqual`, `analyticsEventsEqual`.
- `networkRequestsEqual`, `networkResponsesEqual`, `pagesEqual`.
- `SystemTimeProvider`.
- `SyzygyID.setGenerator`.

### Changed
- **Breaking:** storage values are converted by the key's codec; `get`, `set` and `remove` need a key with a `codec`.
- **Breaking:** event properties and identify traits use `AnalyticsValue` instead of `unknown`.
- **Breaking:** `SyzygyFoundationError` implements `SyzygyError`.

### Fixed
- `SyzygyID.generate()` no longer throws where there is no global `crypto` (React Native).
- `SyzygyVersion.current` reports the released version (it said 2.0.0 in 3.0.0); a test now checks it against `syzygy.yml`.
- README snippets compile against the published API.
- Types for `syzygy-foundation-rn/testing` resolve under TypeScript's `node` (`node10`) module resolution.

### Migration from 3.0.0

1. Storage keys carry a codec. Build them with `createStorageKey`.
   - Before: `const key: StorageKey<number> = { identifier: 'n' };`
   - After: `const key = createStorageKey<number>('n');`
2. `StorageProvider` implementations persist the encoded string.
   - Before: `await backend.write(key.identifier, value);`
   - After: `await backend.write(key.identifier, encodeStorageValue(key, value));` and `decodeStorageValue(key, raw)` on read.
   - Raw strings stored by 3.0.0 implementations are not valid JSON, so a default (JSON) key rejects them with `decoding_failed`. Either rewrite them once as JSON, or read them with the string codec:
   - Before: `createStorageKey<string>('token')`
   - After: `createStorageKey('token', undefined, stringStorageCodec)`
   - Other values stored in a different format need a matching codec or a one-time migration.
3. `MockStorageProvider.inspect()` returns encoded strings.
   - Before: `expect(store.inspect()).toEqual({ n: 1 });`
   - After: `expect(store.inspect()).toEqual({ n: '1' });`
4. Analytics properties and traits are typed. `null`, `undefined` and class instances such as `Date` are no longer accepted.
   - Before: `createAnalyticsEvent('e', { at: new Date(), ref: null })`
   - After: `createAnalyticsEvent('e', { at: new Date().toISOString() })`
   - Before: `identify(userId: string, traits: Record<string, unknown>)`
   - After: `identify(userId: string, traits: AnalyticsProperties)`
5. `SyzygyFoundationError.code` is now a `SyzygyErrorCode`; the old string is `kind`.
   - Before: `if (error.code === 'network')`
   - After: `if (error.kind === 'network')` or `if (error.code.equals(SyzygyErrorCode.networkUnavailable))`
6. The type `SyzygyFoundationErrorCode` is renamed.
   - Before: `SyzygyFoundationErrorCode`
   - After: `SyzygyFoundationErrorKind`
7. `underlying` is renamed to match `SyzygyError`.
   - Before: `error.underlying`
   - After: `error.underlyingError`
8. The default message is the error code.
   - Before: `new SyzygyFoundationError('network').message === 'network'`
   - After: `new SyzygyFoundationError('network').message === 'network_unavailable'`

