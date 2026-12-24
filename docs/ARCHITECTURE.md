# Fretmate architecture

Guitar practice app: tuner, metronome, practice log. One Expo / React Native
codebase; the web build is published to GitHub Pages.

## Principles
- Dependencies point inwards: `app -> features -> shared`. Features never import each other.
- Domain code is pure TypeScript: no React, no platform APIs, no `Date.now()` inside; pass time in.
- Platform APIs sit behind small interfaces in `shared/`, with `.web.ts` and `.native.ts` implementations.
- Small functions with intention-revealing names, no magic numbers, no `any`, no dead code. Comments explain why.
- Every user-visible string goes through i18n (Turkish and English). Every control has an accessible name and role.

## Layout
    src/app/                  expo-router routes, thin: each renders one feature screen
    src/features/tuner/       domain/ state/ ui/ strings.ts index.ts
    src/features/metronome/   domain/ state/ ui/ strings.ts index.ts
    src/features/practice/    domain/ state/ ui/ strings.ts index.ts
    src/shared/theme/         tokens, ThemeProvider-free `theme` object
    src/shared/i18n/          language store, `createTranslator(strings)` hook factory
    src/shared/storage/       `createPersistedStore` (zustand + AsyncStorage), cross-frame sync on web, in memory when storage fails
    src/shared/audio/         ports: `MicrophoneSource`, `ClickPlayer`; web and native implementations
    src/shared/device/        `useLayoutMode()`: 'sidebar' or 'tabs'
    src/shared/deployment/    inline script that recovers pages cached before a deployment
    src/shared/motion/        one frame loop, string and wave paths, reduced motion
    src/shared/brand/         logo mark and wordmark as outlines
    src/shared/stage/         drifting lights behind every screen
    src/shared/splash/        splash: inline script in the static page on the web, React on native
    src/shared/layout/        AppShell: rail >= 900 px, floating tab bar below
    src/shared/ui/            Screen, Panel, BottomSheet, Text, Button, IconButton, SegmentedControl, RadioGroup, Radio, RadioPill
    showcase/                 static page: browser frame + iPhone frame, both running the live app

A feature exposes only its screen(s) through `index.ts`. Tests sit next to the code as `*.test.ts(x)`.

## Shared contracts
    // shared/audio
    interface MicrophoneSource {
      start(onFrame: (samples: Float32Array, sampleRate: number) => void): Promise<void>; // rejects with MicrophoneError
      stop(): void;
    }
    type MicrophoneErrorReason = 'permission-denied' | 'unavailable';
    interface ClickPlayer {
      readonly currentTime: number;                          // audio clock, seconds; stands still while suspended
      resume(): Promise<void>;                               // call from a user gesture
      schedule(atTime: number, accent: boolean): void;
      cancelScheduled(): void;
      suspend(): void;                                       // releases the output until the next resume()
    }
    createMicrophoneSource(): MicrophoneSource
    createClickPlayer(): ClickPlayer

    // shared/storage
    createPersistedStore<T>(name: string, version: number, initializer): zustand hook
    // web: other same-origin frames rehydrate on the `storage` event
    // never rejects: when storage is blocked or full, the state lives in memory

    // shared/ui
    <RadioGroup accessibilityLabel><Radio isSelected onSelect>...</Radio></RadioGroup>
    // web keyboard: Space selects, arrow keys move focus and selection, Tab stops at the selected radio
    // use these (or RadioPill, SegmentedControl) instead of a bare role="radio"

    <BottomSheet title isOpen onClose>...</BottomSheet>    // from the bottom on a phone, from the right on wide windows

    // shared/motion
    useFrameLoop(onFrame, isRunning?)   // stops on screens behind the current one and under reduced motion
    <AnimatedPath getPath />, <StringWave />   // inside an Svg, redrawn without rendering React
    <WaveBundle width height level />
    useSettleAnimation(target)          // spring without overshoot, jumps under reduced motion

    // shared/i18n
    const useTranslation = createTranslator({ tr: {...}, en: {...} })  // both languages must have the same keys (type-checked)
    const t = useTranslation(); t('key')

## Web deployment
- App at `/fretmate/app/` (Expo `baseUrl`, static output), showcase at `/fretmate/`.
- The showcase iframes load `app/`. The phone draws its own status bar and home indicator, and
  its iframe fills only the area between them, so the app needs no knowledge of the phone.
- The phone iframe has `name="iphone"`: frames of one tab share `sessionStorage`, and the reload guard
  below uses `window.name` to tell them apart.
- Below 900 px the showcase sends visitors straight to the app.
- Each deployment deletes the previous hashed bundles, so an inline script in `+html.tsx` reloads a
  page once when cached HTML asks for a missing one (`shared/deployment`).

- The splash is part of the static page, in front of `#root`, and runs from an inline script before any
  bundle has loaded. The functions in that script are copied from their source, so each may only use
  its own parameters. It leaves when the app has started, after a tap or key, or after 5 seconds.

## Visual language
See [DESIGN.md](DESIGN.md).
