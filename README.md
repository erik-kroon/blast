<div align="center">

<img src="docs/images/icon.png" width="96" height="96" alt="The Blast icon: a burst of white and red pixels on black">

# Blast

**Press a key, type a few letters, and it is done.**

A launcher for macOS. One box finds your apps, files, notes and settings, and answers what you ask.

[Install](#install) · [First five minutes](#the-first-five-minutes) · [Guide](docs/guide.md)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/search-dark.webp">
  <img src="docs/images/search-light.webp" width="728" alt="Blast with the letters gard typed in. It lists an app, a script, a link, a snippet, a note and a line from the inbox that are about a garden">
</picture>

</div>

## Why Blast

**It keeps up with you.** The window is there 4 ms after the hotkey, and 99 of 100 key presses are done in under 4 ms. A 120 Hz display shows a new picture every 8 ms.

**Hidden, it rests.** It takes 31 MB of memory and 0.03% of one core, even while other programs keep writing files.

**It understands what you type.** `:3000` finds the server on that port, `quit safari` quits it, and `days until 1 june` counts them. There is no tool to open first.

**All of its looks are yours.** Three colors make a whole theme, light and dark, and every word in it can be read.

<p align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/themes-dark.webp">
  <img src="docs/images/themes-light.webp" width="728" alt="The same search in four looks: red with icons in pixels, green, brown, and plain gray with smooth icons in color">
</picture>
</p>

The numbers are from `blast bench` on an Apple M6 with macOS 27.3, on 26 December 2026. [Speed](docs/speed.md) has the rest, and how to measure your own Mac.

## Install

There is no download yet, so you build it, which takes about a minute. You need a Mac with Apple silicon, macOS 15 or later, Apple’s command line tools (`xcode-select --install`), and [Blood](https://blood-lang.org) 0.0.23, the language Blast is written in.

```sh
git clone https://github.com/erik-kroon/blast.git
cd blast
scripts/bundle --install
open /Applications/Blast.app
```

To move windows and paste for you, Blast needs your permission. The rest works without. You find it in **System Settings › Privacy & Security**:

- From macOS 27.3 on, under **System & App Protection Override**. You can also choose only some apps for Blast to control.
- Before that, under **Accessibility**.

macOS forgets this with every new build, unless you [sign Blast with a certificate of your own](docs/building.md#keep-your-permissions).

## The first five minutes

Three keys are enough:

| Press | To |
| --- | --- |
| <kbd>⌥</kbd> <kbd>Space</kbd> | open Blast from any app |
| <kbd>↵</kbd> | do the main thing with the picked row |
| <kbd>⌘</kbd> <kbd>K</kbd> | see everything else you can do with it |

<kbd>Esc</kbd> goes back, one step at a time. If another app has <kbd>⌥</kbd> <kbd>Space</kbd>, Blast says so and lets you pick other keys.

Now type these:

| Type | Get |
| --- | --- |
| `safair` | Safari, typing mistake and all |
| `days until 1 june` | how long you have to wait |
| `5pm london in tokyo` | the time to call |
| `45 usd in eur` | the amount at today’s rate |
| `temperature` | how hot your Mac is. <kbd>↵</kbd> shows the last ten minutes |
| `note buy milk` | a line on your list. <kbd>↵</kbd>, and you are back where you were |
| `~/Do`, then <kbd>Tab</kbd> | your folders, one by one |

## What it can do

- **Find** apps, files, notes, emoji, pages of System Settings, and every menu item of the app in front.
- **Answer** sums, units, currencies, dates and time zones, as you type.
- **Remember** what you copied in the last 30 days, the texts you write often, and what you want to come back to.
- **Arrange** windows in 33 ways, with hotkeys, and bring back a whole layout.
- **Clean up**: uninstall an app with all it leaves behind, and quit what holds a port or uses your CPU.

**Disk Space** shows what takes the room, and what is safe to clear because it is made again by itself.

<p align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/disk-dark.webp">
  <img src="docs/images/disk-light.webp" width="728" alt="Disk Space: 59.2 GB are safe to clear, listed by kind, with a map of the four projects whose packages take 22 GB">
</picture>
</p>

**This Mac** shows why it is slow, hot, loud or offline.

<p align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/this-mac-dark.webp">
  <img src="docs/images/this-mac-light.webp" width="728" alt="This Mac: CPU, memory, disk, network, battery and heat, with a graph of the CPU and what uses most of it">
</picture>
</p>

The [guide](docs/guide.md) has every key and every tool.

## Make it yours

<kbd>⌘</kbd> <kbd>,</kbd> opens Settings. Everything in there is also a plain file in `~/.config/blast/`, to read, copy and keep in git. For the terminal, add this to your `~/.zshrc`:

```sh
alias blast=/Applications/Blast.app/Contents/MacOS/blast
```

**A theme** from a background, a color for text and one that stands out. Then choose it in Settings › Appearance.

```sh
blast theme moss 0d130f e8f2e6 5fc27a --other
```

**A quicklink**, in `~/.config/blast/links.json`. With this one, `w black holes` searches Wikipedia.

```json
[
  {
    "name": "Search Wikipedia",
    "keyword": "w",
    "target": "https://en.wikipedia.org/w/index.php?search={query}"
  }
]
```

**A script** in any language. This one is there as soon as you type `free space`.

```sh
cat > ~/.config/blast/scripts/free-space.sh <<'EOF'
#!/bin/sh
# @raycast.schemaVersion 1
# @raycast.title Free Space
# @raycast.mode compact
df -h / | awk 'END { print $4 " free" }'
EOF
chmod +x ~/.config/blast/scripts/free-space.sh
```

**A plugin**, which is two files. This one tosses a coin.

```sh
mkdir -p ~/.config/blast/plugins/coin
cat > ~/.config/blast/plugins/coin/plugin.json <<'EOF'
{
  "blast": 1,
  "name": "Coin",
  "commands": [{ "run": "toss", "title": "Toss a Coin" }]
}
EOF
cat > ~/.config/blast/plugins/coin/main.js <<'EOF'
exports.toss = () => ({ done: Math.random() < 0.5 ? "Heads" : "Tails" });
EOF
```

Go on with [settings and files](docs/settings.md), [writing a plugin](extend/PLUGINS.md), or [the terminal](docs/guide.md#from-the-terminal). Or let your coding agent do it: `blast skill` prints a guide for it.

## Privacy

<!-- The daily check for a newer version gets one sentence in this list once it is in, and "for one thing" changes with it. The guide says it too, under "What Blast sees". -->

- There is no account, no telemetry and no sync.
- Blast uses the network by itself for one thing: a public table of exchange rates, once a day at most, and only after you type an amount of money.
- What you copy and what you pick stays on your Mac. Copies that an app marks as a password are never kept.
- Files that you remove go to the Trash, so you can put them back.
- A plugin can do nothing outside Blast until you allow it, one website or program at a time.

The guide says [what Blast sees, and when](docs/guide.md#what-blast-sees).

## What it doesn’t do

- It runs on Macs with Apple silicon only. There will be no Windows or Linux version.
- There will be no AI chat, no accounts, no cloud sync and no extension store.
- It can search the open tabs of one browser, Ardia.
- It is young: version 0.1.0, in English, and not signed by Apple.

## Build it, change it

`blood test` runs all tests, and [Building](docs/building.md) has the rest. Found a bug, or something that feels slow? Open an issue and say which Mac and which macOS you have. Slow counts as a bug.

## License

No license is chosen yet. The JavaScript engine in [`extend/helper/engine`](extend/helper/engine) is Psychoscript, under the MIT license.
