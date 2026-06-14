# 🔨 Forge - Habit Tracker

Forge helps you build consistency with habits, streaks, and clear daily progress in one focused flow.

## ✨ Features

- **The Anvil Dashboard** for fast daily check-ins
- **Habit Cards** with quick complete actions and weekly view
- **Habit Sheet** with detailed progress and calendar history
- **Calendar Tracking** with clear day states (completed, frozen, today, missed, off-day)
- **Custom Habit Schedules** so habits can run only on selected weekdays
- **Theme Palettes** including Original Forge and custom styles
- **Backup** support to export and import your data
- **Reminder Notifications** to stay consistent

## 🌟 Exclusive Features

- **Streak Freeze System** to protect streak continuity when you miss a day
- **Manual Freeze Control** to apply or remove a freeze directly from the habit sheet
- **Gem Reward Economy** where each completed 7-day streak milestone gives 5 gems
- **History-Aware Rewards** that account for previous streak progress and freeze history
- **Scheduled Off-Day Logic** that excludes off-days from streak penalties

## 📱 How It Works

1. Create a habit.
2. Pick the weekdays you want that habit to run.
3. Mark completion daily from the card or the calendar.
4. Use freeze when needed to protect streak continuity.
5. Track gems and streak growth over time.

## 🚀 Getting Started

1. Clone this repository.
2. Install dependencies with `npm install`.
3. Run the app with `npx expo start`.

## 🏗️ Building on an Independent System

If you are building the standalone Android APK on a clean machine, CI/CD runner, or fresh environment:

### 1. Prerequisites
Ensure you have the following installed:
* **Node.js** (v18+)
* **JDK 17** (Java Development Kit)
* **Android SDK** (Standard command-line tools or Android Studio)

### 2. Configure Environment Variables
You must set your path variables so Gradle and Expo know where to find the SDK and Java:
* **Windows (PowerShell)**:
  ```powershell
  [System.Environment]::SetEnvironmentVariable("ANDROID_HOME", "$env:USERPROFILE\AppData\Local\Android\Sdk", "User")
  [System.Environment]::SetEnvironmentVariable("JAVA_HOME", "C:\Program Files\Java\jdk-17", "User")
  ```
* **macOS/Linux**:
  ```bash
  export ANDROID_HOME=$HOME/Library/Android/sdk # macOS
  # or export ANDROID_HOME=$HOME/Android/Sdk # Linux
  export JAVA_HOME=/usr/lib/jvm/java-17-openjdk # Linux example
  export PATH=$PATH:$ANDROID_HOME/platform-tools:$ANDROID_HOME/emulator
  ```

### 3. Accept SDK Licenses
Before building, accept the licenses:
```bash
# Windows
& "$env:ANDROID_HOME\cmdline-tools\latest\bin\sdkmanager.bat" --licenses
# macOS/Linux
$ANDROID_HOME/cmdline-tools/latest/bin/sdkmanager --licenses
```

### 4. Build commands
Execute the following in the repository root directory:
```bash
# 1. Install dependencies
npm install

# 2. Generate the native android directory
npx expo prebuild --platform android

# 3. Compile the release APK
cd android
./gradlew assembleRelease
```

The compiled APK will be generated at:
`android/app/build/outputs/apk/release/app-release.apk`

For additional troubleshooting and optimization details, refer to the full [Build Guide](file:///s:/Web Projects/Forge/BUILD.md).

## 🛠️ Tech Snapshot

- React Native + Expo
- Zustand for state management
- MMKV for on-device persistence
- Reanimated + Gesture Handler for smooth interactions

## 🤝 Contributing

Contributions are welcome. Open an issue or submit a pull request with your proposed changes.

## 👤 Author

**GopikChenth**

- GitHub: [@GopikChenth](https://github.com/GopikChenth)

---

**Forge** - Build lasting habits, one day at a time. 🔥
