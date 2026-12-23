# typetest

A modern, glassmorphic typing speed test web app inspired by Monkeytype — built with vanilla HTML, CSS, and JavaScript.

**Live Demo:** [https://adisiwach.github.io/Typewriter/](https://adisiwach.github.io/Typewriter/)

## Features

- **Multiple Modes**: Time (`15s`, `30s`, `60s`, `120s`), Words (`10`, `25`, `50`, `100`), Quotes (`short`, `medium`, `long`), Code (`javascript`, `python`, `rust`), Zen freeflow, and Custom Text.
- **Modifiers**: Toggle `@ punctuation` and `# numbers`.
- **Live Telemetry & Analytics**: Real-time WPM, accuracy, streak, plus an interactive HTML5 Canvas chart showing Net WPM, Raw WPM, and per-second errors.
- **Interactive Visual Keymap**: Live on-screen keyboard highlighting the next expected key and flashing keystroke feedback.
- **Ghost Pace Caret**: Race against a live target speed cursor (`60`, `90`, or `120 WPM`).
- **Mechanical Switch Audio**: Built-in Web Audio API sound synthesizer (`Thock`, `Clicky`, or `Mute`).
- **6 Switchable Themes**: Cyber Cyan, Neon Synthwave, Emerald Matrix, Sunset Ember, Obsidian Gold, and Arctic Frost (Light).
- **Command Palette & Shortcuts**: Press `Ctrl/⌘ + K` for quick commands, `Tab + Enter` to restart, and `Ctrl/⌥ + ⌫` to delete a word.
- **Local Personal Bests**: Automatically tracks records and recent session history in `localStorage`.

## Run Locally

Open `index.html` directly in your browser, or start a local server:

```bash
python3 -m http.server 8123
```
