
### Added
- Real login, token refresh and logout against a configurable API base URL, with the session kept in the Keychain / Keystore and restored at launch
- Demo login for debug builds without a base URL
- `config/dev.json` and `config/prod.json`, a crash-reporting hook, Android R8 and release signing placeholders
- Home and settings screens in Syzygy UI, dark mode, matching native splash colours, placeholder app icons
- `setup.sh --name --id` with a self-test, run by a `setup-script` CI job

### Changed
- **Breaking:** requires Syzygy Foundation, Core, Services and UI 3.5.0
- **Breaking:** `setup.sh <Name>` is now `setup.sh --name "My App" --id com.example.myapp`
- **Breaking:** `appContainer` is a `SyzygyContainer`; `initDI` now restores the session
- **Breaking:** `AuthRepository` returns no user and throws `AuthFailure`; `AuthUseCase` and `AuthUser` are removed
- **Breaking:** `LoginCubit` takes an `AuthRepository`; `AppRouter.router` is replaced by `createRouter(session)`; `App` moved to `lib/app.dart`
- go_router 17

### Fixed
- Release builds have the Android `INTERNET` permission
- `MainActivity` is in the folder matching its package
- `analysis_options.yaml` now applies its severity overrides

### Removed
- **Breaking:** the AI layer, the Core `Router` registration, the unused context and string extensions, placeholder files and `equatable`
- The personal iOS team ID, the empty `RunnerTests` target and duplicate debug/profile manifests

