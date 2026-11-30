# QSTRide
Every Move Matters. A local-first activity recorder built with Expo, React Native, TypeScript and MapLibre. The QS monogram is a replaceable brand concept.

## Run
Use Node 22.13+ and npm. Run `npm ci`, then `npm start` for an installed development client. For the browser run `npm run web -- --localhost --port 8081`. Open http://localhost:8081. In VS Code use the **QSTRide · Live preview** launch configuration. Metro serves Fast Refresh. Playwright uses a separate browser context on the same address.

## Android

For a persistent VS Code preview on port 8081 run `node scripts/preview.cjs`. This keeps Metro running across development phases and retries after an unexpected bundler exit.
Install JDK 17, Android SDK Platform 36, build tools, NDK 27.1.12297006 and CMake. Set ANDROID_HOME and JAVA_HOME. Run `npx expo prebuild --platform android` and `npx expo run:android` with an attached device. Expo Go cannot load MapLibre or run this background task. For a self-contained local APK run `android/gradlew.bat -p android assembleRelease`. The default generated release variant uses the local development signing key. Supply your own private signing configuration for store distribution. Keep signing material outside source control. Build iOS with Xcode on macOS.

On Windows, use an ASCII build path with a project subfolder. If using `subst`, map the parent directory (for example `R:/QSTRide`), not the project itself to a drive root: Expo autolinking skips a filesystem root when locating package.json.

After setting the SDK/JDK environment variables, run `powershell -File scripts/build-android.ps1`. It builds arm64 by default with one worker, uses UTF-8 for Windows paths, copies the APK into the repository root and prints SHA-256. For an x86_64 emulator add `-Architecture x86_64`. This command uses the generated development signing key unless you configure private release signing separately.

## Recording and privacy
Choose a sport, allow precise and background location, start, pause/resume, finish, then save. Android uses a foreground service. Native sessions and points persist in SQLite. After a cold restart, an interrupted recording opens paused at its last reliable location time. Resume to start a new route segment, or finish and save the recovered activity. System force-stop, battery restrictions and withdrawn permissions can interrupt delivery. GPS requires a usable satellite/location fix. Map tiles require network access. No downloadable offline map packs. OpenFreeMap, OpenMapTiles and OpenStreetMap attribution is shown on maps.

Saved map previews and exports hide fixes within 200 metres of the first and last points by default, including return visits. Complete records stay locally available to the user. This setting cannot guarantee anonymity. Browser preview uses browser-local storage, browser location and foreground tracking. Changing origin or clearing site data affects preview history.

## Current limitations

Native background delivery and battery usage still require a physical device test. GPS moving time, speed between fixes and elevation gain are estimates and depend on sensor accuracy. Altitude is omitted when its accuracy is unavailable or poor. Explicit pause periods and location gaps longer than 90 seconds are excluded from connecting route segments. The avatar currently uses initials. No downloadable offline map packs or cloud sync are implemented. The browser preview's geolocation runs while the page is open.

The dependency audit after updating MapLibre GL JS reports zero critical issues, five high and sixteen moderate issues in the SDK dependency tree. A distribution release needs an SDK/dependency upgrade review and a private signing key. The current native project uses a development signing configuration.

## Test commands
Run `npm test`, `npm run typecheck` and `npx expo install --check`. See PROGRESS.md for executed checks. For native acceptance, walk or inject an emulator route, lock/unlock, pause while moving, resume, disconnect network, save, reopen and export GPX. Check location denial and interrupted sessions. Repeat on a physical device to assess battery and lock-screen delivery.
