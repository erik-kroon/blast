# Building and changing Blast

[What you need](#what-you-need) · [Build and install](#build-and-install) · [Keep your permissions](#keep-your-permissions) · [A disk image](#a-disk-image) · [Work on it](#work-on-it) · [Where things are](#where-things-are)

## What you need

- A Mac with Apple silicon and macOS 15 or later.
- Apple’s command line tools: `xcode-select --install`.
- [Blood](https://blood-lang.org) 0.0.23. With another version, run `blood toolchain install 0.0.23`, and Blast’s scripts pick it by themselves.

## Build and install

```sh
git clone https://github.com/erik-kroon/blast.git
cd blast
scripts/bundle --install
open /Applications/Blast.app
```

The first build downloads what Blast depends on and takes about a minute. Without `--install` the app is left in `build/Blast.app`.

For a newer version, run `git pull` and `scripts/bundle --install` again. A Blast that is running starts the new one by itself, as soon as its window is closed and nothing in it is unsaved. The one before stays in `build/Blast.before.zip`.

## Keep your permissions

macOS ties the permissions you give an app to its signature. Without a certificate every build has a new one, so macOS forgets what Blast may do, though its list still shows Blast as allowed. Blast says so when that happens. Choose **Allow…** there: it takes the old entry off the list, and you allow Blast once more.

A certificate that you make yourself ends that:

1. Open **Keychain Access › Certificate Assistant › Create a Certificate**.
2. Name it `blast` and choose the type **Code Signing**.
3. Build with `scripts/bundle --sign blast --install`, and choose **Always Allow** when macOS asks about the key.

## A disk image

`scripts/bundle --dmg` also packs `build/Blast-0.1.0.dmg`, about 6 MB, for Macs with Apple silicon.

Without a certificate from Apple, macOS stops it the first time on a Mac that downloads it. Open **System Settings › Privacy & Security** there and choose **Open Anyway**.

The [releases](https://github.com/erik-kroon/blast/releases) have such a certificate, and Apple has checked them. To make one like that you need a membership in Apple's Developer Program. Once per Mac:

1. In **Keychain Access › Certificate Assistant** choose **Request a Certificate From a Certificate Authority**, and save the request to disk.
2. At [developer.apple.com](https://developer.apple.com/account/resources/certificates/add) make a **Developer ID Application** certificate from it, and open what you download.
3. Make an app-specific password at [account.apple.com](https://account.apple.com), then run `xcrun notarytool store-credentials blast` and give it that.

Then every release is one command. It signs Blast, has Apple check the app and the disk image, which takes some minutes, and puts Apple's answer into both:

```sh
scripts/bundle --sign "Developer ID Application" --notarize blast
```

The app brings the licenses of what is in it. When Blast takes in code from somewhere new, put its license into [`licenses`](../licenses).

## Work on it

```sh
blood pkg fetch                             # what it depends on, once
blood check                                 # types
blood test                                  # all tests
blood build blast.main -o build/blast       # the program, and its two helpers
blood build blast.index.main -o build/blast-index
blood build blast.plugins.main -o build/blast-plugins
build/blast start --test /tmp/blast-trial   # run it off screen, away from your real files
```

`--test` takes no hotkeys and does nothing to your Mac. It reads steps such as `open`, `type window` and `rows` from standard input, and `build/blast help` lists them all. `build/blast look search out.png --test /tmp/blast-trial` draws a screen into a file.

[AGENTS.md](../AGENTS.md) has the rules for the code, and [the plan](plan.md) says why it is built the way it is. What a change may cost is in [Speed](speed.md).

## Where things are

| Folder | What is in it |
| --- | --- |
| `core/` | What Blast finds and what can be done with it. It touches nothing |
| `app/` | The screens, the settings, startup and the command line |
| `files/`, `calc/` | The file index, the calculator. Ranking is [hunch](https://github.com/erik-kroon/hunch), a library of its own |
| `clips/`, `texts/`, `windows/`, `procs/`, `remove/`, `space/` | One tool each: clipboard, snippets and notes, windows, processes, uninstalling, disk space |
| `extend/` | Quicklinks, scripts and plugins |
| `mac/` | Every call into macOS that is Blast’s own. Hotkeys, the Trash, opening at login and what the rest of `mac/` stands on are in [mackit](https://github.com/erik-kroon/mackit), a library of its own |
| `plugins/` | The plugins that come with Blast |
