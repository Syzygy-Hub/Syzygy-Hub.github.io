
### Added
- `AuthenticatedNetworkClient`: bearer token for allowed https hosts, one refresh and resend on 401
- `TokenRefreshConfig`; single-flight `refresh()`; `restore()` and `flush()` on `TokenAuthProvider`
- `SecureStoreAdapter` and `SecureStorageProvider`
- `BiometricAuthenticator`
- The push device token is persisted when a `StorageProvider` is given
- `HttpTransport` / `IoHttpTransport` to use any HTTP client
- `AdapterPushProvider` and `PushPlatformAdapter`: payload parsing, tap routing, no Firebase
- WebSocket handshake headers, heartbeat and connection state stream
- `package:syzygy_services_flutter/testing.dart`

### Changed
- **Breaking:** depends on Foundation 3.5.0 (async storage, `AnalyticsValue`, its WebSocket contract)
- **Breaking:** token refresh is an OAuth `refresh_token` grant
- **Breaking:** every non-2xx response throws `HttpNetworkError`
- **Breaking:** `maxRetries` counts retries; POST and PATCH are not repeated without an `Idempotency-Key`
- **Breaking:** test doubles moved to `testing.dart`
- **Breaking:** `DeviceProvider.deviceId` is a `Future`; `appVersion` is the app's
- **Breaking:** push API redesigned
- `dispose()` no longer closes an `HttpClient` you passed in
- Remote config holds exactly the defaults plus the latest response after a fetch
- Token refresh never follows a redirect
- One redaction list for logged headers, URLs, analytics, crash reports and breadcrumbs

### Fixed
- The refresh token and expiry were lost on refresh
- Going offline during a refresh signed the user out
- A sign-out during a refresh could be undone
- A response body that stalled could outlive the timeout
- WebSocket races between `connect()`, `disconnect()` and reconnection
- `getDouble` returns whole numbers; `getInt` accepts whole numbers only

### Migration from 3.0.0

1. Auth: `TokenAuthProvider(storage, networkClient: c, refreshEndpoint: url)` is now
   `TokenAuthProvider(storage: storage, refreshClient: c, refreshConfig: TokenRefreshConfig(endpoint: url))`.
   - Your endpoint must accept `grant_type=refresh_token` (form, or `encoding: TokenRequestEncoding.json`)
     and answer with `access_token`, optionally `refresh_token` and `expires_in`.
   - Without a config, `refresh()` throws `TokenRefreshNotConfiguredError` instead of returning the old token.
   - `NetworkUnavailableAuthError` is removed: see `TokenRefreshNotConfiguredError` and `FoundationAuthError`.
   - Only HTTP 400 and 401 sign the user out.
2. Storage: the default is `SecureStorageProvider`; pass `SecureStorageProvider(adapter: ...)` to persist.
   The keys `auth.accessToken` and `auth.refreshToken` are unchanged (`auth.expiresAt` is new), so a token
   saved by your own 3.0.0 provider is read if your adapter can see the same entries.
   `setSecure`, `getSecure` and `removeSecure` are removed.
3. Test doubles (`InMemory...`, `Console...`, `RecordingBackoffClock`): also import
   `package:syzygy_services_flutter/testing.dart`.
4. HTTP: replace `if (response.isClientError)` checks with `on HttpNetworkError catch (e)`.
   The code for a 5xx is now `server_error_<status>`, not `server_error`. `maxRetries: 1` used to mean one
   attempt; use `0`. `close()` is now `dispose()`.
5. WebSocket: `sendBytes` is now `sendBinary`; `binaryMessages` is removed, so filter `messages` for
   `WebSocketBinaryMessage`; `WebSocketProvider` and `WebSocketConnectionState` come from Foundation;
   streams close on `dispose()`, not `disconnect()`; a failed `connect()` throws instead of retrying.
6. Push: `unregisterToken()` is `unregister()`; `onNotification` is `addReceivedListener`;
   `handleNotification` takes the raw map; `title` and `body` are nullable, `data` is
   `Map<String, String>`; the `NotificationPayload.alert/deepLink/silent/badge` factories are removed.
7. Device: `await device.deviceId`, and pass `appVersion:` to `IoDeviceProvider`.
8. Remote config: `NetworkRemoteConfigProvider` accepts any `NetworkClientProtocol`.


