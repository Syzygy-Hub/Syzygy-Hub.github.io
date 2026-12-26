// Written content: layer copy for the home page and the getting-started steps. Versions are never
// written here; {v} is replaced with the version from the ecosystem feed. The code comes from the
// libraries' own READMEs, which are compiled against the published packages.
export const LAYER_COPY = {
  foundation: ['The shared contracts.', 'Storage, networking, sign-in, errors and analytics are defined here once, so every layer above speaks the same language.'],
  core: ['How an app holds together.', 'Dependency injection, navigation and deep links, state, events, configuration and logging.'],
  services: ['Everything that touches the outside world.', 'Token refresh that survives going offline, secure storage, WebSockets, push and biometrics.'],
  ui: ['Components in your colours, or ours.', 'Buttons to bottom sheets, light and dark, with the same names on every platform.'],
  ai: ['Streaming, tools, and an agent that knows when to stop.', 'Bring any OpenAI-compatible server. Step limits, approval and timeouts are built in.'],
  base: ['A real app to start from.', 'Sign-in, saved sessions, settings and tests, already wired together. Rename it and build.'],
};

export const STATE_CODE = {
  ios: `import SyzygyCore

let store = StateStore<Int, Int>(initial: 0) {
    state, amount in state + amount
}
let states = store.observe()
store.dispatch(1)`,
  android: `import com.syzygyhub.core.state.StateReducer
import com.syzygyhub.core.state.StateStore

val store = StateStore(0, StateReducer<Int, Int> { state, amount ->
    state + amount
})
val isLarge = store.select { it > 10 }
store.dispatch(1)`,
  rn: `import { StateStore } from 'syzygy-core-rn';

const store = new StateStore(0, (state: number, amount: number) =>
  state + amount,
);
const isLarge = store.select((state) => state > 10);
store.dispatch(1);`,
  flutter: `import 'package:syzygy_core_flutter/syzygy_core_flutter.dart';

final store = StateStore<int, int>(
  0,
  reducer: (state, amount) => state + amount,
);
final isLarge = store.select((state) => state > 10);
store.dispatch(1);`,
};

const clone = (p) => `git clone https://github.com/Syzygy-Hub/syzygy-base-${p}.git
cd syzygy-base-${p}
./setup.sh --name "My App" --id com.example.myapp`;

export const START = {
  ios: {
    lead: 'From an empty folder to a signed-in SwiftUI app.',
    needs: ['A Mac with Xcode 16 or later', 'iOS 17 or later on the simulator or device'],
    clone: clone('ios'),
    run: ['open MyApp.xcodeproj', 'Xcode fetches the packages. Choose a simulator and press <strong>Run</strong>. To use a real iPhone, pick your team under Signing &amp; Capabilities first.'],
    server: ['Set <code>apiBaseURL</code> in <code>App/AppConfig.swift</code>. Debug builds use <code>dev</code> and release builds use <code>prod</code>. Use https.', ''],
    add: ['Package.swift', `dependencies: [
    .package(url: "https://github.com/Syzygy-Hub/syzygy-core-ios", from: "{v}"),
    .package(url: "https://github.com/Syzygy-Hub/syzygy-services-ios", from: "{v}")
]`],
    di: `import SyzygyCore

struct Greeter: Sendable {
    let greeting: String
}

func makeGreeter() async throws -> Greeter {
    let container = Container()
    await container.register(String.self) { _ in "Hello" }
    await container.register(Greeter.self, lifetime: .singleton) { container in
        Greeter(greeting: try await container.resolve(String.self))
    }
    return try await container.resolve(Greeter.self)
}`,
  },
  android: {
    lead: 'From an empty folder to a signed-in Jetpack Compose app.',
    needs: ['JDK 17 or later', 'An Android Studio version that supports Android Gradle Plugin 9.3, with Android SDK 37.1', 'Android 10 (API 29) or later on the device'],
    clone: clone('android'),
    run: ['./gradlew installDebug', 'With a device or emulator connected, this builds and installs the debug app. You can also open the folder in Android Studio and run the <code>debug</code> variant.'],
    server: ['Set the addresses in <code>gradle.properties</code>. They must be https.', `app.apiBaseUrl.dev=https://dev.api.your-domain.com
app.apiBaseUrl.prod=https://api.your-domain.com`],
    add: ['settings.gradle.kts and build.gradle.kts', `// settings.gradle.kts, inside dependencyResolutionManagement.repositories
maven { url = uri("https://jitpack.io") }

// build.gradle.kts
implementation("com.github.Syzygy-Hub:syzygy-core-android:{v}")
implementation("com.github.Syzygy-Hub:syzygy-services-android:{v}")`],
    di: `import com.syzygyhub.core.di.Container
import com.syzygyhub.core.di.Lifetime
import com.syzygyhub.core.di.register
import com.syzygyhub.core.di.resolve

class ApiClient(val baseUrl: String)

suspend fun dependencyInjection() {
    val container = Container()
    container.register(Lifetime.SINGLETON) { ApiClient("https://api.example.com") }
    val client = container.resolve<ApiClient>()
}`,
  },
  rn: {
    lead: 'From an empty folder to a signed-in TypeScript app on both stores’ platforms.',
    needs: ['Node.js 22.11 or later', 'Xcode and Ruby with Bundler for iOS', 'Android Studio with JDK 17 or later for Android'],
    clone: clone('rn'),
    run: ['npm run ios\nnpm run android', 'The first run installs the packages, gems and pods, so it takes a few minutes.'],
    server: ['Set the addresses in <code>src/config/environment.ts</code>. Debug builds use <code>development</code> and release builds use <code>production</code>. Use https.', ''],
    add: ['Terminal', 'npm install syzygy-core-rn syzygy-services-rn syzygy-foundation-rn'],
    di: `import { Container, Lifetime } from 'syzygy-core-rn';

const container = new Container();
container.register('apiUrl', Lifetime.Singleton, () => 'https://api.example.com');
container.register('client', Lifetime.Scoped, (c) => ({ url: c.resolve<string>('apiUrl') }));

const screenScope = container.createChildContainer();
const client = screenScope.resolve<{ url: string }>('client');`,
  },
  flutter: {
    lead: 'From an empty folder to a signed-in Flutter app on iOS and Android.',
    needs: ['Flutter 3.35 or later', 'Xcode 16 or later for iOS 15 and up', 'Android Studio for Android 7 (API 24) and up'],
    clone: clone('flutter'),
    run: ['flutter pub get\nflutter run --dart-define-from-file=config/dev.json', 'Start a simulator or connect a device first.'],
    server: ['Set <code>API_BASE_URL</code> in <code>config/dev.json</code> and <code>config/prod.json</code>, then pass the matching file when you run or build. Use https.', 'flutter build appbundle --dart-define-from-file=config/prod.json'],
    add: ['pubspec.yaml', `dependencies:
  syzygy_core_flutter: ^{v}
  syzygy_services_flutter: ^{v}`],
    di: `import 'package:syzygy_core_flutter/syzygy_core_flutter.dart';

class Greeter {
  Greeter(this.logger);
  final Logger logger;

  void greet(String name) => logger.info('Hello $name');
}

void main() {
  final container = SyzygyContainer()
    ..register<Logger>(
      Lifetime.singleton,
      (_) => Logger()..addDestination(ConsoleLogDestination()),
    )
    ..register<Greeter>(
      Lifetime.transient,
      (c) => Greeter(c.resolve<Logger>()),
    );

  container.resolve<Greeter>().greet('Syzygy');
}`,
  },
};

// The migration page opens with these; the full lists are the changelogs themselves.
export const WATCH = [
  ['Saved data may need converting', 'Storage keys now carry a converter. A value written by 3.0.0 as a plain string is not valid JSON, so the default key rejects it with <code>decoding_failed</code>. Read it with the string converter, or rewrite it once.'],
  ['POST and PATCH stop retrying', 'Services only retries requests that are safe to repeat. Add an <code>Idempotency-Key</code> header to a POST or PATCH that your server can recognise as a repeat.'],
  ['Colours change, and dark mode turns on', 'Themes now use the Syzygy palette and follow the system setting. Pass your own light and dark themes to keep your colours.'],
];
export const MIGRATE = {
  foundation: 'Storage is asynchronous on iOS, Android and Flutter, and keys carry a converter on Android and React Native. Analytics values are typed. Errors have shared codes. The WebSocket contract now lives here.',
  core: 'Deep links keep a custom scheme’s host as the first path segment. A scoped dependency gets one instance per container, and registering a type again replaces it. Flutter’s <code>Container</code>, <code>Router</code>, <code>Route</code> and <code>AppLifecycleState</code> gain a <code>Syzygy</code> prefix. Android needs Kotlin 2.2.',
  services: 'Token refresh uses the standard OAuth form request. Going offline no longer signs people out. Every final error status is thrown. The push API is new, and the Android library now works in Android apps only.',
  ui: 'New colours, themes that follow the system, and duplicate components merged into one. Foundation is no longer a dependency.',
  ai: 'Messages hold parts instead of a string, streams deliver typed events, and errors have one type with stable codes. <code>maxSteps</code> now counts model calls.',
  base: '<code>setup.sh</code> takes <code>--name</code> and <code>--id</code>. Sign-in is rebuilt around a saved session, and AI is no longer included. Base is a template, so compare it with your app rather than upgrading in place.',
};
