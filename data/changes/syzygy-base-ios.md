
### Added
- Real sign-in through Services: login, refresh and logout endpoints, Keychain storage, session restore
- Demo account for debug builds with no server configured
- Settings screen, crash-reporting hook, dev and prod configuration, placeholder app icons
- Unit tests for authentication and the DI container
- CI job that tests `setup.sh`

### Changed
- **Breaking:** Syzygy libraries at exactly 3.5.0
- **Breaking:** iOS 17.0 is the minimum (the project was set to 26.5)
- **Breaking:** `setup.sh` takes `--name` and `--id` (was a single name)
- **Breaking:** `AppDependencies.container` is replaced by the async `makeContainer()`
- **Breaking:** no default server; set `apiBaseURL` in `AppConfig`
- Screens use Syzygy UI components and follow the system light or dark appearance

### Removed
- **Breaking:** the AI layer dependency
- **Breaking:** the mock auth types, app colour and font tokens, string and view extensions, and setup stubs
- Template UI test target
- Personal signing team ID

