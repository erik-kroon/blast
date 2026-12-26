<div align="center">

<img src="docs/images/icon.png" width="128" height="128" alt="The blast icon: a burst of white and red pixels on black">

# Blast

**Press a key, type a few letters, and it is done.**

A launcher for macOS that finds anything on your Mac and does things with it.<br>
Built to be the fastest there is. Private by design. Written entirely in [Blood](https://blood-lang.org).

[What it does](#what-it-does) · [Speed](#speed) · [Install](#install) · [Make it yours](#make-it-yours) · [Extend it](#extend-it) · [Privacy](#privacy)

<br>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/search-dark.png">
  <img src="docs/images/search-light.png" width="728" alt="blast with the word window typed in, listing Window Positions, Center, Restore, Maximize and the halves with their hotkeys">
</picture>

</div>

## Why Blast

- **It keeps up with you.** A key press takes under 3 milliseconds, and nothing slow is allowed to hold up typing.
- **It is one app instead of seven.** Search, clipboard history, window positions, an uninstaller, a process killer, snippets and notes, with the same keys everywhere.
- **It is yours.** Every hotkey can change. Settings, themes, snippets and notes are plain files that you can read, copy and keep in git.
- **It stays on your Mac.** No account, no telemetry, no cloud.

## What it does

| Tool | What you get |
| --- | --- |
| **Apps and settings** | Open any app or any page of System Settings. What you pick often moves up, and one typing mistake such as `safair` still gets you there. |
| **Files** | Find a file by name among hundreds of thousands, with a preview beside it. Words can come in any order and name its folders too, and with nothing typed you see the files you used last. Press Tab to take a search into files, or type a path such as `~/Doc` and press Tab for the rest. |
| **Clipboard history** | Text, links, colors, images and files from the last 30 days. Tab shows one kind at a time, and so does a word such as `image`. Pin what you need. Copies that an app marks as a password are never kept. |
| **Windows** | 33 commands: halves, thirds, quarters, fourths, center, maximize, next display and more. Save a whole layout and bring it back. |
| **Uninstall** | Removes an app together with what it leaves behind. You see every file first, it all goes to the Trash, and you can put it back. |
| **This Mac** | Why it is slow, hot, loud or offline: CPU, memory, disk, network, battery and heat, each with its last ten minutes. Type `cpu`, `my ip` or `uptime` for a quick answer. |
| **Disk space** | See what takes the space, biggest first, as a list and a map. Above it is what is safe to clear, because it is made again by itself: caches, build files, packages of projects at rest. It all goes to the Trash, and you can put it back. |
| **Processes** | See what uses your CPU, memory and disk, and quit it or pause it. `quit safari` quits an app. |
| **Ports** | See which servers listen, your own first, open one in the browser, and free its port. Type `:3000` to find what is holding that one. |
| **Menus** | Search every menu item of the app in front, and the icons in your menu bar. |
| **Calculator** | Math, units, currencies, dates and time zones, answered as you type and written the way your Mac writes numbers. |
| **The web and words** | `github.com` and `localhost:3000` open in your browser, `define zest` asks your Mac’s dictionary, and what Blast doesn’t find you can search the web for. Nothing is sent before you press Return. |
| **Snippets** | Text you use often, with places to fill in. Type a keyword such as `;sig` in any app to expand it, once you turn that on. |
| **Inbox** | Select text in any app and press a hotkey, or Shift twice, and it is kept for later without leaving the app. Paste it back, tick it off, sort it into sections, or hand it to an agent. `note buy milk` adds a line too. It is one Markdown file of yours. |
| **Notes** | Markdown files in a folder of yours, such as an Obsidian vault. Search finds them by name and by what is in them. |
| **Emoji and symbols** | Find them by name or by feeling. |
| **Text formats** | Pretty JSON, change case, Base64, URL encoding, a new UUID. |
| **Your Mac** | Lock, sleep, restart, dark mode, volume, Wi-Fi, Bluetooth, keep awake, pick a color, eject disks, empty the Trash. |

<div align="center">
<br>
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/snippets-dark.png">
  <img src="docs/images/snippets-light.png" width="49%" alt="Snippets, with a preview and the actions for the picked one">
</picture>
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/notes-dark.png">
  <img src="docs/images/notes-light.png" width="49%" alt="Notes, with a preview and the actions for the picked one">
</picture>
</div>

### Ask it something

| Type | Get |
| --- | --- |
| `15% of 340` | 51 |
| `72f in c` | 22.222222 °C |
| `45 usd in eur` | today's rate |
| `days until 1 june` | how long you have to wait |
| `today + 3 weeks` | the date |
| `time in tokyo` | the time there |

### Keys

| Press | To |
| --- | --- |
| <kbd>⌥</kbd> <kbd>Space</kbd> | open Blast |
| <kbd>⌥</kbd> <kbd>V</kbd> | open the clipboard history |
| <kbd>↵</kbd> | do the main thing |
| <kbd>⌘</kbd> <kbd>K</kbd> | see everything else you can do. Type to find one |
| <kbd>⌘</kbd> <kbd>1</kbd> to <kbd>9</kbd> | do the main thing with that row. Hold <kbd>⌘</kbd> to see the numbers |
| <kbd>⌘</kbd> <kbd>↓</kbd> or <kbd>↑</kbd>, <kbd>⌥</kbd> <kbd>↓</kbd> or <kbd>↑</kbd> | go to the last or the first row, and to the next group or the one before |
| <kbd>⌥</kbd> <kbd>⌘</kbd> <kbd>↓</kbd> or <kbd>↑</kbd> | read on in a long text beside the list, or go back. The wheel does it too |
| <kbd>→</kbd> | go in: into a tool or a folder, and at any other row to its actions |
| <kbd>←</kbd> | go back to where you were, with the same words and the same row |
| <kbd>Esc</kbd> | the same, one thing at a time: a question, the menu, what you typed, and then the way you came. It closes Blast at the end, and leads from Settings back into it |
| <kbd>⌘</kbd> <kbd>W</kbd> | close Blast |
| <kbd>⌘</kbd> <kbd>,</kbd> | open Settings, at the page about what is on the screen |
| <kbd>Tab</kbd> | look for files instead |
| <kbd>⌃</kbd> <kbd>⌥</kbd> <kbd>←</kbd> or <kbd>→</kbd> | put the window on that half. Again makes it two thirds, then one third |
| <kbd>⌃</kbd> <kbd>⌥</kbd> <kbd>↵</kbd> | maximize |
| <kbd>⌃</kbd> <kbd>⌥</kbd> <kbd>C</kbd> | center |
| <kbd>⌃</kbd> <kbd>⌥</kbd> <kbd>⌫</kbd> | put the window back where it was |

While you type, the keys that edit text are the text's, as in every app. Go to a row with an arrow or a click, and they are the row's. The other mouse button opens the actions of a row, and files and copied pictures can be dragged out of theirs.

These are the defaults. You can change the hotkeys and the keys of actions in Settings. To give a hotkey to anything else that Blast finds, press <kbd>⌘</kbd> <kbd>K</kbd> on its row and choose **Set a Hotkey…**. Blast says at once if something has those keys already. **Set an Alias…** gives it a short word of yours, and **Hide From Search** leaves it out.

## Speed

Blast has limits that every feature has to fit in. These are the latest measurements, on an Apple M6 with a 120 Hz display.

| | Measured | Limit |
| --- | --- | --- |
| Work for one key press, 99th percentile | **2.4 ms** | 4 ms |
| From the hotkey reaching Blast to the window being there, median | **4.4 ms** | 10 ms |
| Finding a file among 898,000, median | **under 0.5 ms** | 2 ms, 99th percentile |
| CPU while hidden | **0.04%** of one core | 0.1% |
| Memory while hidden | **32 MB** | 40 MB |

Right after you have used every tool it holds about 40 MB, and half a minute later about 35.

How it gets there:

- The window is built once, at startup, and the empty screen is drawn before you press the hotkey.
- One thread owns everything you see. Whatever has to wait happens elsewhere, and an answer that comes too late is dropped.
- Opening, closing and typing have no animation.
- There is no web view. Blast draws every pixel of its window itself.

Measure it on your own Mac with `blast bench keys` and `blast bench show`. Both run off screen.

## Install

Blast is young, and there is no download yet. Building it takes about a minute, and longer on a busy Mac.

You need macOS 15 or later and [Blood](https://blood-lang.org). It takes Blood 0.0.23. If you have another version, run `blood toolchain install 0.0.23` first, and Blast picks it by itself.

```sh
git clone https://github.com/erik-kroon/blast.git
cd blast
scripts/bundle --install
open /Applications/Blast.app
```

Run `scripts/bundle --install` again for a newer version. A Blast that is running starts the new one by itself, as soon as its window is closed and nothing in it is unsaved. Without a certificate, macOS then forgets that Blast may use Accessibility, though its list still shows it as allowed. Blast says so when that happens: take it off the list with the minus button, and add it again.

`scripts/bundle --dmg` packs it into `build/Blast-0.1.0.dmg` as well. It runs on Macs with Apple silicon. Blast is not signed with a certificate from Apple yet, so on a Mac that downloads it, macOS stops it the first time: open **System Settings › Privacy & Security** and choose **Open Anyway**.

The first time, three rows help you to begin: the keys that open Blast, opening at login, and the permission to move windows and paste. Press <kbd>Esc</kbd> to skip them, and they never come back.

All permissions are in **Settings › Permissions**. Each one is optional, and Blast tells you what is missing without it.

| Permission | What it is for |
| --- | --- |
| Accessibility, called **System & App Protection Override** since macOS 27.3 | Moving windows, pasting, searching menus, using the text you selected. Since 27.3 you can choose single apps for it, and Blast tells you when it is about another one |
| Full Disk Access | Finding all of your files, and all that an app leaves behind |
| Clipboard | Clipboard history. Choose “Always Allow”, or macOS asks each time |

macOS also asks before Blast may tell Finder or System Events to do something, such as emptying the Trash.

> [!TIP]
> macOS ties permissions to an app's signature. Sign Blast with a certificate, and your permissions last through every new build. Without one you have to give them again after each build. One that you make yourself will do: open **Keychain Access › Certificate Assistant › Create a Certificate**, name it `blast`, and choose the type **Code Signing**. Then build with `scripts/bundle --sign blast --install`, and choose **Always Allow** when macOS asks about the key.

To use Blast from the terminal, add this to your shell's profile:

```sh
alias blast=/Applications/Blast.app/Contents/MacOS/blast
```

## Make it yours

Everything has a good default, and most of it can change:

- **How it looks:** the theme, the icon, the shape of the picked row, how much of the desktop shows through, how close the rows are.
- **What it does:** what Return does with each kind of result, the keys of every action, what shows when Blast opens, what search finds, and what comes when it finds nothing.
- **What asks first:** questions whose answer Blast can take back can go. What cannot be undone always asks.

Pin what you need every day with <kbd>⌘</kbd> <kbd>P</kbd>. <kbd>⌘</kbd> <kbd>,</kbd> opens Settings from anywhere in Blast, and <kbd>⌘</kbd> <kbd>F</kbd> finds a setting there by any word. Blast's own search finds them too: type `row height` or `clipboard days`.

<details>
<summary><b>See the Appearance settings</b></summary>
<br>
<div align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/appearance-dark.png">
  <img src="docs/images/appearance-light.png" width="560" alt="The Appearance page in Settings, with themes, seven app icons and the shapes of the picked row">
</picture>
</div>
</details>

Use the settings window, or edit `~/.config/blast/settings.toml`. They are the same thing. The file holds only what you changed, and Blast applies it the moment you save.

```toml
[look]
rows = "compact"
row = "smoke"

[windows]
gap = 12

[items."window.top-half"]
hotkey = "control+option+up"

[items."app:com.apple.Safari"]
alias = "web"
```

**Make a theme of your own** in Settings › Appearance. Pick three colors, and Blast works out the rest so that everything can be read. Settings wears it while you choose, and the light or dark side is made with it. `blast theme moss 0d130f e8f2e6 5fc27a --other` does the same in the terminal.

A theme is a small file of colors in `~/.config/blast/themes/`:

```toml
mode = "dark"
accent = "#e0885a"
selection = "#3a2a24"
muted = "#8a746a"
background = "#1d1614"
foreground = "#ecdcd2"
```

If a color would make text hard to read, Blast adjusts it. `blast config check` finds every mistake in your files, with the line it is on and how to fix it.

## Extend it

**Quicklinks** open an address or a folder. With this one in `~/.config/blast/links.json`, `w black holes` searches Wikipedia:

```json
[
  {
    "name": "Search Wikipedia",
    "keyword": "w",
    "target": "https://en.wikipedia.org/w/index.php?search={query}"
  }
]
```

**Shell commands** run when you start with `>`, as in `> df -h`. Save the ones you use often and give them a keyword.

**Scripts** in any language show up in search. Put an executable file in `~/.config/blast/scripts/`.

What you run this way does not get Blast's permissions. A command, a script, a hook or a plugin's program that wants to control other apps, or to read what macOS protects, has to ask for that itself, and macOS names it when it does.

**Plugins** are a folder with a `plugin.json` and a `main.js`. They can add commands, rows in search, lists, pages, forms, and actions on files, processes and text. Blast draws them, so they look and feel like the rest.

```js
exports.top = async (input, blast) => {
  const answer = await blast.web("https://api.example.com/stories");
  return {
    list: answer.json().map((s) => ({
      title: s.title,
      actions: [{ title: "Open", open: s.url }, { title: "Copy address", copy: s.url }],
    })),
  };
};
```

A plugin has no access of its own. It names each thing it needs, down to the single website or program, and gets nothing until you allow it in Settings. [Writing a plugin](extend/PLUGINS.md) has the whole contract.

## From the terminal, and for agents

Everything Blast does has a name, and you can call it from anywhere.

```sh
blast window.left-half            # move the front window
blast files invoice --json        # find files, as JSON
blast calc "45 usd in eur"
blast note "call the dentist"
blast look search out.png --dark  # draw a screen into a file
```

A command that ends work or removes something is refused unless you add `--yes`.

Your coding agent can set Blast up for you. `blast skill` prints a guide that tells it what to edit, what to leave alone and how to check its work. It cannot give itself or a plugin a permission. Only you can, in Settings.

## Privacy

- There is no account, no telemetry and no sync.
- Blast itself uses the network for one thing: a public table of exchange rates. It downloads that once a day at most, and only after you type an amount of money.
- The folder and the selected text of the window in front are used once, when you open Blast, and never saved. You can turn that off.
- If you turn on Shift Shift for the inbox, Blast hears when you press Shift. It hears no other key for that, and nothing in password fields.
- Clipboard history stays on your Mac. You choose how long it is kept, and which apps it ignores.
- Files that you remove with Blast go to the Trash, so you can put them back.
- Other programs can only reach Blast as you, on your Mac, and they cannot read the clipboard through it unless you allow it.

## What it will not be

There will be no AI chat, no accounts, no cloud sync, no extension store, and no Windows or Linux version. Blast does one job on one platform.

## Work on Blast

```sh
blood pkg fetch                             # what it depends on, once
blood check                                 # types
blood test                                  # all tests
blood build blast.main -o build/blast       # the program
build/blast start --test /tmp/blast-trial   # run it off screen, away from your real files
```

Use `--test` while you work. It takes no hotkeys, does nothing to your Mac, and reads steps such as `open`, `type window` and `rows` from standard input.

Found a bug, or something that feels slow? Open an issue and say which Mac and which version of macOS you have. Slow counts as a bug.
