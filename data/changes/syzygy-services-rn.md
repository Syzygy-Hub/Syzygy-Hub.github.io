
Requires `syzygy-foundation-rn` ^3.5.0. Contains breaking changes.

### Added
- `AuthenticatedNetworkClient` and `isHostAllowed`
- `SecureStorageProvider` over an app-supplied `SecureStoreAdapter`
- `TokenRefreshConfig`; `JWTAuthProvider.flush()`; `legacyStorage` option
- `BiometricAuthenticator`
- `DefaultDeviceProvider`, `DefaultPushProvider`, `PushAdapter`, `parseNotificationPayload`
- Redaction helpers: `redactHeaders`, `redactUrl`, `redactProperties`
- `RemoteConfigProvider.getInt`
- Optional `StorageProvider` on `DefaultPushProvider` to persist the device token
- WebSocket handshake headers, app-level heartbeat, connect timeout
- `fetch` option on `FetchNetworkClient`
- Entry points `syzygy-services-rn/testing` and `syzygy-services-rn/node`

### Fixed
- Refresh: non-2xx is never treated as success; network and server failures no longer sign the user out; sign-out during a refresh is no longer undone; concurrent refreshes share one request
- Per-request timeout now covers reading the body; `dispose()` cancels in-flight requests
- Stale sockets after reconnect or repeated `connect()`
- No reliance on `TextDecoder` or `atob`, which Hermes may lack

### Changed (breaking) and how to migrate
| Change | Migration |
|--------|-----------|
| Main entry has no in-memory or console classes | Import them from `syzygy-services-rn/testing` |
| `NodeFileProvider`, `joinPath`, `NodeDeviceProvider` moved | Import from `syzygy-services-rn/node`; in React Native use `DefaultDeviceProvider` |
| `FileProvider` uses `Uint8Array`, not `Buffer` | Convert with `Buffer.from(bytes)` if needed |
| `appVersion` is no longer read from `package.json`; `osVersion` is supplied | Pass `appVersion` and `osVersion` |
| `refreshUrl` replaced by `refresh: { endpoint }`; request is now OAuth form `refresh_token` and the response uses `access_token`, `refresh_token`, `expires_in` | Set `refresh`; use `encoding: 'json'` for a JSON body |
| `network` is optional and must not be an `AuthenticatedNetworkClient` | Pass a plain client or nothing |
| `storage` is optional and defaults to secure storage | Keep passing your storage, or pass `secureStore` and `legacyStorage` |
| Session is restored by the constructor | `restore()` can still be awaited |
| Retries only for idempotent requests and 408, 429, 500, 502, 503, 504 | Add `Idempotency-Key` to retry a POST or PATCH |
| All non-2xx responses throw; codes `client_error_<n>`, `server_error_<n>` replace `server_error`; message `HTTP <status>` | Check `error.statusCode` or `error.code` |
| `WebSocketProvider` is Foundation's: `send` is now `sendText`; `onBinaryMessage` removed | `onMessage` delivers binary frames as `Uint8Array` |
| Reconnect attempts default to 3; `connect()` rejects on a failed handshake without retrying | Set `maxReconnectAttempts` |
| `PushProvider.unregisterToken` is `unregister`; `simulateNotification` is testing only | Call `handleNotification(raw)` |
| `NotificationPayload.title` / `body` optional; `data` is `Record<string, string>` | Stringify non-string values |
| Remote config must be a JSON object; a JSON `null` value falls back to the default | None |
| A 3xx that is not followed has code `redirect_<status>`; token refresh does not follow redirects | Use a refresh endpoint that does not redirect |
| Analytics properties use Foundation `AnalyticsProperties`; sensitive values are redacted | Use string, number, boolean, list or object values |


