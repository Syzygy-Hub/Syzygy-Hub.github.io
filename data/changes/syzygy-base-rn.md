
### Added
- Real login, session restore, token refresh and logout through Services 3.5.0, with Keychain/Keystore storage
- Demo mode for debug builds with no API base URL
- Settings screen, crash reporting hook, placeholder app icons, light and dark launch colours
- `setup.sh --name --id` and a CI job that tests it

### Changed (breaking)
- Libraries are at exactly 3.5.0; screens use Syzygy UI components and follow the system theme
- The auth layer is replaced by `AuthService`; `AuthUseCase`, `AuthRepository` and `LoginViewModel` are gone
- `initDI()` is replaced by `bootstrap()`; `DI_KEYS.storageProvider`, `stateStore`, `authRepository` and `authUseCase` are gone
- Login no longer expects a `user` object, and register and `/auth/me` are removed
- `setup.sh` takes `--name` and `--id` instead of one name
- Android release builds use R8 and are no longer signed with the debug key

### Removed
- The AI layer, `axios`, `zustand`, `@react-native/new-app-screen`, stubs, unused extensions and the CLI patch

### Security
- `npm audit`: no known vulnerabilities (React Native CLI 20.2.0 and updated dependencies)
- Ruby gems updated; one `activesupport` advisory has no release compatible with CocoaPods

