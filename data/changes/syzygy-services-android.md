
### Added
- `AuthenticatedNetworkClient`: bearer token for allowed `https` hosts, one refresh and resend on 401
- `TokenRefreshConfig` (form or JSON), single-flight refresh, `restore()`, `awaitPendingWrites()`
- `SecureStorageProvider`: AES-256-GCM with an Android Keystore key
- `BiometricAuthenticator` and `AndroidBiometricAuthenticator`
- Vendor-independent push: `DefaultPushProvider`, `PushAdapter`, received and tap listeners, `NotificationPayload.route`, optional token persistence
- `com.syzygy.services.testing` package
- WebSocket handshake headers and heartbeat; an app-supplied `OkHttpClient` for HTTP and WebSocket
- `jitpack.yml`

### Changed (breaking)
| Change | Migration |
|--------|-----------|
| Android Services is now Android-only: an AAR with `minSdk` 26, no longer a JVM jar. Same coordinates | Depend on it from an Android application or library module |
| Foundation 3.5.0 is required: storage is `suspend`, keys carry codecs, analytics values are `AnalyticsValue` | Use `StorageKey.string(..)` etc.; call storage from a coroutine; wrap values with `AnalyticsValue.of` |
| `JWTAuthProvider(storage, networkClient, refreshUrl)` | `JWTAuthProvider(context, TokenRefreshConfig(url))`. The body is now form encoded; use `TokenRefreshEncoding.JSON` to send JSON |
| `AuthError` cases | Now `RefreshNotConfigured`, `RefreshRejected`, `RefreshFailed`, `RefreshResponseInvalid`, `RefreshCancelled` |
| A failed refresh no longer signs out, except on 400 or 401 | Handle `AuthError.RefreshFailed` and retry later |
| `EncryptedStorageProvider` removed | `SecureStorageProvider(context)` |
| `SharedPreferencesStorageProvider()` was memory only | `SharedPreferencesStorageProvider(context)` persists; tests use `testing.InMemoryStorageProvider` |
| `ConsoleAnalyticsProvider`, `ConsoleCrashReporter`, `Breadcrumb`, `StubPushProvider` moved | Import from `com.syzygy.services.testing` |
| `ConsoleAnalyticsProvider` prints nothing by default | `ConsoleAnalyticsProvider(context)` (debuggable builds) or `debugLogging = true` |
| `BuildDeviceProvider` | `AndroidDeviceProvider(context)` |
| `PushProvider.unregisterToken()`, `handlePayload(String)` | `unregister()`, `handleNotification(map or JSON)`; `key=value` strings are no longer parsed |
| Services `WebSocketProvider` and `WebSocketConnectionState` removed | Use Foundation's: `connectionState` is a `StateFlow`, `messages` carries `WebSocketMessage` (no `binaryMessages`), send errors are `WebSocketError` |
| `connect(url, maxReconnectAttempts)` retried the first handshake | `connect(url)` throws at once; `maxReconnectAttempts` is a constructor parameter |
| POST and PATCH are no longer retried; 501 and 505 are not retried | Add an `Idempotency-Key` header to make a POST retryable |
| `maxRetries` now counts retries (default 3 = up to 4 attempts) | Lower it by one to keep the old number of attempts |
| `NetworkError` message is `HTTP <status>`; codes `client_error_<n>`, `server_error_<n>` | Read `statusCode` and `body` |
| Requests after `close()` throw `NetworkError(cancelled)`, not `IllegalStateException` | Catch `NetworkError` |
| Remote config no longer converts strings; `setValue` and `defaults` take `Any` | Send JSON numbers and booleans |
| A successful remote config fetch replaces earlier values: only defaults plus that response remain | Put fallback values in `defaults` |

### Fixed
- Requests no longer hang when the connection drops while the body is read
- WebSocket reconnects after a drop; binary frames are no longer duplicated as text
- Remote config reads numbers and booleans; a real JSON parser is used for config, tokens and payloads
- `maxRetries = 0` sends the request once
- Coroutine cancellation is rethrown
- `appVersion` is the app's version; one redaction list for headers, URLs, analytics and crash data

