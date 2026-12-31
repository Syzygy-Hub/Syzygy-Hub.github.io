// Written content: layer copy for the home page and the getting-started steps. Versions are never
// written here; {v} is replaced with the version from the ecosystem feed. The code comes from the
// libraries' own READMEs, which are compiled against the published packages.
// Plain words: someone who has never written an app should be able to follow the home page.
export const LAYER_COPY = {
  foundation: ['The ground rules.', 'Every part of an app has to agree on the basics: what counts as an error, how things are saved, how to tell the time. Foundation settles that once, so the rest fits together.'],
  core: ['The nervous system.', 'Tap a button and something should happen. Core carries that message, moves you between screens and remembers where you were.'],
  services: ['The link to the outside world.', 'Signing in, sending and receiving, notifications, unlocking with a face or a fingerprint. If the signal drops, you stay signed in.'],
  ui: ['Everything you see and touch.', 'Buttons, forms, menus and messages that are ready to use, in light and dark. They come in our colours, or yours.'],
  ai: ['A helper inside the app.', 'It can chat, answer questions and get small jobs done. You can make it ask before it acts, and it knows when to stop. A demo version works with no account and no key.'],
  base: ['A clean place to start.', 'A new app with every layer already connected and nothing in your way. Give it your name and build the part that makes it yours.'],
};
// Examples of what is inside each layer, for the home page. The layer pages list the real modules.
export const LAYER_PARTS = {
  foundation: ['Saving', 'Errors', 'Dates and times', 'Checking forms', 'Being online or not'],
  core: ['Moving between screens', 'Opening links', 'Remembering', 'Switching features on and off'],
  services: ['Signing in', 'Sending and receiving', 'Notifications', 'Face and fingerprint', 'Safe storage', 'Crash reports'],
  ui: ['Buttons', 'Forms', 'Cards', 'Menus', 'Messages', 'Light and dark'],
  ai: ['Chat', 'Answers from your own documents', 'Jobs with limits', 'Memory'],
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
    lead: 'From an empty folder to your own SwiftUI app.',
    needs: ['A Mac with Xcode 16 or later', 'iOS 17 or later on the simulator or device'],
    clone: clone('ios'),
    run: ['open MyApp.xcodeproj', 'Xcode fetches the packages. Choose a simulator and press <strong>Run</strong>. To use a real iPhone, pick your team under Signing &amp; Capabilities first.'],
    server: ['Set <code>apiBaseURL</code> in <code>AppConfig.swift</code>, in the <code>App</code> folder. Debug builds use <code>dev</code> and release builds use <code>prod</code>. Use https.', ''],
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
    lead: 'From an empty folder to your own Jetpack Compose app.',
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
    lead: 'From an empty folder to your own TypeScript app on both stores’ platforms.',
    needs: ['Node.js 22.13 or later', 'Xcode and Ruby with Bundler for iOS 17 and up', 'Android Studio with JDK 21 or later for Android 10 (API 29) and up'],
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
    lead: 'From an empty folder to your own Flutter app on iOS and Android.',
    needs: ['Flutter 3.44 or later', 'Xcode 16 or later for iOS 17 and up', 'Android Studio for Android 10 (API 29) and up'],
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

// How to run the example app, for people who want to see a finished one first.
export const EXAMPLE_RUN = {
  ios: ['open SyzygyExample.xcodeproj', 'Run the <code>SyzygyExample</code> scheme on a simulator.'],
  android: ['./gradlew installDebug', 'With a device or emulator connected, this installs the app.'],
  rn: ['npm install\nbundle install && (cd ios && bundle exec pod install)\nnpx react-native run-ios\nnpx react-native run-android', 'The first run takes a few minutes.'],
  flutter: ['flutter pub get\nflutter run --dart-define-from-file=config/dev.json', 'Start a simulator or connect a device first.'],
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
