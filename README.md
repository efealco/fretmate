# Fretmate

A guitar practice companion on a dark stage: tuner, metronome and practice log, in Turkish and English.
Everything that moves in it moves like a string that is plucked, rings and settles.

The tuner knows seven tunings: Standard, Drop D, Double Drop D, DADGAD, Open D, Open G and Half step down.

One Expo / React Native codebase runs on iOS, Android and the web. The web build is published at
[efealco.tech/fretmate](https://efealco.tech/fretmate/).

The code structure and the rules it follows are described in
[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md), the visual language in [docs/DESIGN.md](docs/DESIGN.md).

## Getting started

Requires Node.js 22 or newer.

```sh
npm install
npm run web
```

Native audio uses [react-native-audio-api](https://github.com/software-mansion/react-native-audio-api),
which Expo Go does not include. On a phone or simulator, use a development build:

```sh
npm run ios      # needs Xcode
npm run android  # needs Android Studio
```

After that first build, `npm start` is enough to continue developing.

## Commands

| Command                | What it does                                    |
| ---------------------- | ----------------------------------------------- |
| `npm start`            | Starts the development server                   |
| `npm run web`          | Starts the development server and opens the web |
| `npm test`             | Runs the unit tests                             |
| `npm run lint`         | Checks code quality and the dependency rules    |
| `npm run typecheck`    | Checks the types                                |
| `npm run format`       | Formats every file                              |
| `npm run format:check` | Checks the formatting                           |
| `npm run build:web`    | Exports the static web app to `dist/app`        |
