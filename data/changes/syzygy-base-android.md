
### Added
- Working login, session restore, token refresh and logout against `{base}/auth/...`, using Services 3.5.0
- Demo mode in debug builds with no API base URL
- Settings screen, crash-reporting hook, release signing placeholders, `setup-script` CI job
- Tests for the login flow, the DI container and demo mode in debug and release

### Changed (breaking)
- Syzygy Foundation, Core, Services and UI 3.5.0; screens use Syzygy UI components and follow the system theme
- `setup.sh` now takes `--name` and `--id` (was one positional name)
- `BASE_URL` build field replaced by `API_BASE_URL`, set from `app.apiBaseUrl.dev` / `app.apiBaseUrl.prod`
- `AppModule` registers in its constructor; `setup()` and `provideLoginViewModel()` are replaced by `start()`
- `AuthUseCase` removed; view models use `AuthRepositoryProtocol`
- Only a token refresh rejected with 400 or 401 signs the user out

### Removed (breaking)
- AI layer
- Retrofit, Gson, the OkHttp logging interceptor and AndroidX Security
- `TokenRefreshNetworkClient`, `ApiError`, the extension files, stub modules and template tests

