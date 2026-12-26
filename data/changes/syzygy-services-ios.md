
Requires syzygy-foundation-ios 3.5.0. Contains breaking changes.

### Added
- `TokenRefreshConfig` and single-flight refresh; `restore()` and `waitForPendingWrites()` on `SyzygyAuthProvider`
- `AuthenticatedNetworkClient` with an allowed-host list
- `BiometricAuthenticator` and `LocalBiometricAuthenticator` (`LAContext`)
- `KeychainAccessibility`; `statusCode`, `headers` and `body` on `NetworkServiceError`
- WebSocket handshake headers, heartbeat and `connectionStates()`
- `SyzygyPushProvider`, `PushSubscription`, APNs/FCM/flat payload parsing, tap routing
- Library product `SyzygyServicesTesting`

### Fixed
- The refresh request now sends the refresh token; signing out during a refresh is no longer undone; being offline no longer loses the session
- `disconnect()` no longer reconnects the WebSocket; `connect` now waits for the handshake
- Storage failures are thrown; `clear()` no longer removes other app data or the device ID
- `timeoutSeconds` limits the whole request, including the body; 5xx responses now throw
- Numbers and booleans in remote config are told apart
- The refresh request never follows a redirect; unfollowed 3xx errors are `redirect_<status>`
- Remote config drops keys removed on the server, and a JSON `null` falls back to the default
- One redaction list for headers, URLs, analytics, crash metadata and breadcrumbs
- `dispose()` no longer invalidates a session passed in by the app

### Migration
| 3.0.0 | 3.5.0 |
|---|---|
| Token restored in `init` | `await auth.restore()` before reading `state` at launch |
| `SyzygyAuthProvider(storage:networkClient:refreshEndpoint:)` | `SyzygyAuthProvider(storage:refreshConfig:networkClient:)`; `storage` is any `StorageProvider` |
| Refresh response decoded as `AuthToken` JSON | Endpoint must return `access_token`, `refresh_token`, `expires_in` |
| `get`/`set`/`remove`/`clear` synchronous | `async throws` (Foundation 3.5.0) |
| `getOrThrow(_:)` | `get(_:)`, which throws `SyzygyStorageError.decodingFailed` |
| `UserDefaultsStorageProvider.clear()` wiped the app domain | Removes only keys written by 3.5.0 or later; remove older keys yourself |
| Keychain items `WhenUnlocked` | `AfterFirstUnlockThisDeviceOnly`, applied when an item is next written; configurable |
| 5xx returned as a response | Throws `NetworkServiceError` (`server_error_<status>`) |
| `POST`/`PATCH` retried | Only with an `Idempotency-Key` header |
| Cancellation threw `NetworkServiceError(.cancelled)` | Throws `CancellationError` |
| `APNSPushProvider`, `deviceTokenString` | `SyzygyPushProvider`, `deviceToken` |
| `NotificationPayload(title:body:userInfo:)`, `make…` helpers | `NotificationPayload(title:body:data:)` or `parse(_:)`; `title`/`body` are optional |
| `onNotification` replaced the handler; `handleNotification(payload)` | Adds a listener; `handleNotification(userInfo)` |
| Services' `WebSocketProvider`, `WebSocketMessage`, `WebSocketError`, `WebSocketConnectionState` | Use the types in `SyzygyFoundation` |
| `URLSessionWebSocketProvider` streams finished on `disconnect()` | They finish on `dispose()` |
| `ConsoleAnalyticsProvider`, `ConsoleCrashReporter`, `InMemoryRemoteConfigProvider` | `import SyzygyServicesTesting` |
| Analytics properties `[String: String]` | `[String: AnalyticsValue]` |
| `JWTAuthProvider`, `AuthError` | Removed: use `SyzygyAuthProvider`, `AuthProviderError` |

