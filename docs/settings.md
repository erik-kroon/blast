# Settings and files

Everything you can change in the settings window is also a line in a text file, and the other way round. Blast notices a saved file within three seconds, so there is nothing to restart.

- **How it looks:** the theme, the icons, the shape of the picked row, how much of the desktop shows through, how close the rows are.
- **What it does:** what Return does with each kind of result, the keys of every action, what shows when Blast opens, what search finds, and what comes when it finds nothing.
- **What asks first:** questions whose answer Blast can take back can go. What can’t be undone always asks.

In Blast, <kbd>⌘</kbd> <kbd>,</kbd> opens Settings, and <kbd>⌘</kbd> <kbd>F</kbd> finds a setting there by any word. Blast’s own search finds them too: type `row height`.

[Files](#files) · [settings.toml](#settingstoml) · [Every setting](#every-setting) · [One thing at a time](#one-thing-at-a-time) · [Themes](#themes) · [Quicklinks](#quicklinks) · [Shell commands](#shell-commands) · [Scripts](#scripts) · [Hooks](#hooks) · [Every command](#every-command)

## Files

They are all in `~/.config/blast/`. Copy the folder to another Mac, or keep it in git, but leave out `data/`, which is Blast’s own.

| File | Holds |
| --- | --- |
| `settings.toml` | Settings, hotkeys, aliases and names |
| `themes/NAME.toml` | One theme each |
| `links.json` | Quicklinks |
| `commands.json` | Saved shell commands |
| `scripts/` | Scripts, one file each |
| `plugins/NAME/` | Plugins, one folder each |
| `hooks/EVENT/` | Scripts that run after something happens |
| `layouts.json` | Window layouts that you saved in the settings window |

If you make a mistake, Blast leaves out that line and uses the rest. `blast config check` lists every mistake with its line and how to fix it. [How to get the `blast` command](guide.md#from-the-terminal).

Three things can never be turned on from a file, only by you in the settings window: expanding snippets as you type, what a plugin may do, and reading the clipboard from the terminal.

## settings.toml

It holds only what you changed.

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

An editor that knows JSON schemas can complete and check it: `settings.schema.json` is beside it, and so is `theme.schema.json` for themes.

## Every setting

`look.rows` in this list is `rows` under `[look]` in the file. `blast skill` prints the same list for the version that you have.

### General

| Setting | What it does | Takes | Default |
| --- | --- | --- | --- |
| `general.menu_bar` | Show Blast in the menu bar. | true or false | `false` |
| `general.notices` | Say in a small notice what was done, such as Copied, once Blast has closed. | true or false | `true` |
| `general.updates` | Say when a newer version of Blast is out. For that, Blast asks GitHub once a day for the number of the newest one. It sends nothing but that request, and downloads nothing. | true or false | `true` |
| `general.opens_on` | The display that Blast opens on: the one with the pointer, the main one, or the one with the front window. | "pointer", "main", "front" | `"pointer"` |
| `general.height` | How tall the window is. It stays so tall whatever it shows. | "usual", "short", "tall" | `"usual"` |
| `general.sits` | Where on its display it opens: a little above the middle, in the middle, or near the top. | "upper", "middle", "top" | `"upper"` |
| `general.keep_typed` | For how many seconds a search is kept after Blast closes. 0 clears it at once. | a number from 0 to 3600 | `0` |
| `opening.shows` | What shows before anything is typed, in this order. What is not in the list does not show. | a list of some of "waiting", "running", "pinned", "suggestions", "selection" | `["waiting", "running", "pinned", "suggestions", "selection"]` |
| `opening.suggestions` | How many suggestions show then. | a number from 1 to 20 | `5` |
| `opening.pinned` | The rows that are pinned, in this order: a command by its name, or anything else by the key that `blast search` prints. A folder ends in /. | a list of names and keys | `[]` |

### Appearance

| Setting | What it does | Takes | Default |
| --- | --- | --- | --- |
| `look.appearance` | Follow the Mac, or always be dark or light. | "mac", "dark", "light" | `"mac"` |
| `look.rows` | Compact fits more results. | "roomy", "compact" | `"roomy"` |
| `look.dark` | The theme while Blast is dark: blast/default, blast/plain, or the name of a file in themes/. | the name of a theme | `"blast/default"` |
| `look.light` | The theme while Blast is light: blast/default, blast/plain, or the name of a file in themes/. | the name of a theme | `"blast/default"` |
| `look.icon` | The app icon that stands for Blast itself. Finder keeps the one that the app was built with. The small icons beside Blast's commands are look.tile_style. | "red", "red-lit", "mark", "core", "comic", "glow", "paper" | `"glow"` |
| `look.row` | How the picked row comes apart: a shape, flat for one color, or theme for what the theme has. | "theme", "slant", "smoke", "bow", "drift", "shards", "straight", "flat" | `"theme"` |
| `look.row_strength` | How clearly the picked row stands out. It never goes so far that its words are hard to read. | "subtle", "medium", "strong" | `"subtle"` |
| `look.dots` | The size of the dots in the picked row. | "fine", "medium", "coarse" | `"fine"` |
| `look.tiles` | colors gives each of Blast's own tiles a color for what it does. | "theme", "colors" | `"theme"` |
| `look.tile_style` | How the small icons beside Blast's own commands are drawn: grid, in pixels on a tile of dots; pixels, the same on a plain tile; sprite, in larger pixels without a tile; smooth, in fine lines. Apps and files keep their own icons, and the icon of Blast itself is look.icon. | "grid", "pixels", "sprite", "smooth" | `"grid"` |
| `look.glass` | How much of the desktop shows through. | "theme", "off", "little", "some", "lots" | `"theme"` |
| `look.settings` | How the settings window is drawn: dots, in the theme with controls made of dots; plain, in the theme with solid controls; mac, with macOS's own controls and colors. | "dots", "plain", "mac" | `"dots"` |
| `look.code_color` | Show code in color, in the colors of the theme: files, copies, snippets, and code in notes and plugins. The colors are a good guess, and now and then a word has the wrong one. | true or false | `true` |
| `look.code_font` | The font of code: geist, Geist Mono, which comes with Blast, or mac, the one that macOS has for code. | "geist", "mac" | `"geist"` |
| `preview.files` | Show a preview beside the list of files. | true or false | `true` |
| `preview.clips` | Show a preview beside what was copied. | true or false | `true` |
| `preview.uninstall` | Show what a file is beside what an app leaves behind. | true or false | `true` |

### Search

| Setting | What it does | Takes | Default |
| --- | --- | --- | --- |
| `search.apps` | Find apps. | true or false | `true` |
| `search.settings` | Find the pages of System Settings. | true or false | `true` |
| `search.commands` | Find Blast's own commands. | true or false | `true` |
| `search.links` | Find quicklinks and scripts. | true or false | `true` |
| `search.tabs` | Find the tabs open in Ardia. | true or false | `true` |
| `search.menus` | Find the menu items of the app in front, and the icons in the menu bar. | true or false | `true` |
| `search.snippets` | Find snippets. | true or false | `true` |
| `search.notes` | Find notes by their names, and by what is in them. | true or false | `true` |
| `search.inbox` | Find what is left to do in the inbox, by its words. | true or false | `true` |
| `search.plugins` | Find the commands of plugins, and the rows they keep. | true or false | `true` |
| `search.answers` | Answer sums, units, currencies and dates. | true or false | `true` |
| `search.positions` | Which window positions search shows: those with a hotkey or a past use, with one row for the rest, or all. | "used", "all" | `"used"` |
| `search.formats` | The same for the text formats. | "used", "all" | `"used"` |
| `search.files` | How many files show among the results. 0 keeps them behind Tab. | a number from 0 to 20 | `0` |
| `search.order` | Which kind comes first where two results fit equally well. Those left out come after. | a list of some of "apps", "settings", "commands", "scripts", "links", "snippets", "notes", "plugins", "tabs" | `["apps", "settings", "commands", "scripts", "links", "snippets", "notes", "plugins", "tabs"]` |
| `search.context` | Use the front window's folder and the selected text when Blast opens. They are never saved. | true or false | `true` |
| `search.learn` | Put what is picked often first. | true or false | `true` |
| `nothing.web` | When nothing is found, a row searches the web with this quicklink. It is the name of one in links.json that has {query} in its target. auto takes the first of them that is a search engine, or else Google, and an empty text shows no such row. | the name of a quicklink, `"auto"` or `""` | `"auto"` |
| `nothing.files` | When nothing is found, a row goes on in file search. | true or false | `true` |
| `nothing.agent` | When nothing is found, a row starts an agent with the text, if you allowed the T3 Code plugin. | true or false | `false` |

### Files and notes

| Setting | What it does | Takes | Default |
| --- | --- | --- | --- |
| `files.folders` | The folders whose files can be found. ~ is the home folder. | a list of texts | `["~"]` |
| `files.skip` | Names of files and folders to leave out. * stands for anything. | a list of texts | `["node_modules", ".git", "*.tmp"]` |
| `files.hidden` | Find hidden files too. | true or false | `false` |
| `notes.folder` | The folder that holds the notes, with the folders in it, such as an Obsidian vault. ~ is the home folder. Empty means Blast's own. Changing it moves nothing. | the path of a folder, or `""` | `""` |

### Clipboard and inbox

| Setting | What it does | Takes | Default |
| --- | --- | --- | --- |
| `clipboard.keep` | Keep a history of what is copied. | true or false | `true` |
| `clipboard.days` | How many days an item is kept. Pinned items stay. | a number from 1 to 3650 | `30` |
| `clipboard.images` | Keep images too. | true or false | `true` |
| `clipboard.megabytes` | How much room the history may take. | a number from 10 to 20000 | `500` |
| `clipboard.never` | The IDs of apps whose copies are never kept, such as com.apple.Passwords. | a list of texts | `[]` |
| `inbox.done_when_pasted` | Mark something in the inbox as done once it was pasted. | true or false | `false` |

### This Mac, processes and the calculator

| Setting | What it does | Takes | Default |
| --- | --- | --- | --- |
| `this_mac.history` | Remember how busy, full and warm the Mac was in the last ten minutes, for the graphs of This Mac. It is kept in memory alone, and rests while the display sleeps. | true or false | `true` |
| `this_mac.menu_bar` | One reading to show beside Blast's icon in the menu bar, or off for none. | "off", "cpu", "memory", "disk", "network", "battery", "heat" | `"off"` |
| `processes.first` | Whether the processes that use most CPU, most memory or the disk most come first. | "cpu", "memory", "disk" | `"cpu"` |
| `calculator.currency` | Your own currency. An amount alone, such as 20 usd, is answered in it. mac takes it from the Mac's region. | a code such as `"eur"`, or `"mac"` | `"mac"` |
| `calculator.units` | The units in which an amount alone, such as 5 miles, is answered. | "mac", "metric", "imperial" | `"mac"` |

### Hotkeys and windows

| Setting | What it does | Takes | Default |
| --- | --- | --- | --- |
| `hotkeys.not_in` | The IDs of apps in which Blast's hotkeys do nothing, such as com.apple.Terminal. | a list of texts | `[]` |
| `windows.gap` | Points between windows, and between a window and the edge of its display. One that fills the display has none. | a number from 0 to 64 | `8` |
| `windows.cycle` | Repeating the hotkey of a half makes it two thirds, then one third. | true or false | `true` |

### What Return does

| Setting | What it does | Takes | Default |
| --- | --- | --- | --- |
| `return.clip` | What Return does with something you copied. Every other action keeps its keys. | "paste", "copy" | `"paste"` |
| `return.file` | What Return does with a file. Every other action keeps its keys. | "open", "reveal", "paste_path", "copy_path", "quick_look" | `"open"` |
| `return.app` | What Return does with an app. Every other action keeps its keys. | "open", "reveal", "move_window", "search_menus" | `"open"` |
| `return.snippet` | What Return does with a snippet. Every other action keeps its keys. | "paste", "copy" | `"paste"` |
| `return.emoji` | What Return does with an emoji. Every other action keeps its keys. | "paste", "copy" | `"paste"` |
| `return.answer` | What Return does with the answer to a sum. Every other action keeps its keys. | "copy", "paste" | `"copy"` |
| `return.note` | What Return does with a note. Every other action keeps its keys. | "open", "edit", "copy" | `"open"` |
| `return.inbox` | What Return does with something in the inbox. Every other action keeps its keys. | "paste", "copy", "done" | `"paste"` |
| `return.tab` | What Return does with an open tab. Every other action keeps its keys. | "open", "copy" | `"open"` |
| `return.process` | What Return does with a process. Every other action keeps its keys. | "quit", "reveal", "copy_pid" | `"quit"` |

### What asks first

| Setting | What it does | Takes | Default |
| --- | --- | --- | --- |
| `ask.files` | Ask before a file goes to the Trash. ⌘Z puts it back. What cannot be undone always asks. | true or false | `true` |
| `ask.uninstall` | Ask before an app is uninstalled. ⌘Z puts it back. For an app that is open Blast always asks, because it has to quit. What cannot be undone always asks. | true or false | `true` |
| `ask.inbox` | Ask before something leaves the inbox. ⌘Z puts it back. What cannot be undone always asks. | true or false | `false` |

### Keys of actions

| Setting | What it does | Takes | Default |
| --- | --- | --- | --- |
| `keys.open` | Open. | keys with `command`, or `"none"` | `"command+o"` |
| `keys.reveal` | Show in Finder. | keys with `command`, or `"none"` | `"command+return"` |
| `keys.run` | Run. | keys with `command`, or `"none"` | `"command+r"` |
| `keys.paste` | Paste. | keys with `command`, or `"none"` | `"shift+command+v"` |
| `keys.copy` | Copy. | keys with `command`, or `"none"` | `"command+c"` |
| `keys.pin` | Pin. | keys with `command`, or `"none"` | `"command+p"` |
| `keys.edit` | Edit. | keys with `command`, or `"none"` | `"command+e"` |
| `keys.new` | New note or snippet. | keys with `command`, or `"none"` | `"command+n"` |
| `keys.quick_look` | Quick Look. | keys with `command`, or `"none"` | `"command+y"` |
| `keys.copy_path` | Copy path. | keys with `command`, or `"none"` | `"shift+command+c"` |
| `keys.paste_path` | Paste path. | keys with `command`, or `"none"` | `"shift+command+v"` |
| `keys.open_with` | Open with… | keys with `command`, or `"none"` | `"shift+command+o"` |
| `keys.trash` | Move to Trash. | keys with `command`, or `"none"` | `"command+delete"` |
| `keys.move_window` | Move an app’s window. | keys with `command`, or `"none"` | `"command+m"` |
| `keys.search_menus` | Search an app’s menus. | keys with `command`, or `"none"` | `"command+f"` |
| `keys.quit` | Quit. | keys with `command`, or `"none"` | `"command+q"` |
| `keys.force_quit` | Force quit. | keys with `command`, or `"none"` | `"command+delete"` |
| `keys.uninstall` | Uninstall. | keys with `command`, or `"none"` | `"command+delete"` |
| `keys.trash_ticked` | Move what is ticked to the Trash. | keys with `command`, or `"none"` | `"command+delete"` |
| `keys.tick_all` | Tick all. | keys with `command`, or `"none"` | `"command+a"` |
| `keys.copy_pid` | Copy PID. | keys with `command`, or `"none"` | `"command+c"` |
| `keys.sort` | Sort processes. | keys with `command`, or `"none"` | `"shift+command+s"` |
| `keys.format` | Change format. | keys with `command`, or `"none"` | `"shift+command+f"` |
| `keys.save_snippet` | Save as snippet. | keys with `command`, or `"none"` | `"command+s"` |
| `keys.delete` | Delete a clip. | keys with `command`, or `"none"` | `"command+delete"` |
| `keys.close` | Close a tab. | keys with `command`, or `"none"` | `"command+w"` |
| `keys.done` | Mark as done in the inbox. | keys with `command`, or `"none"` | `"command+d"` |
| `keys.tick` | Tick in the inbox. | keys with `command`, or `"none"` | `"command+t"` |
| `keys.merge` | Make one of what is ticked. | keys with `command`, or `"none"` | `"command+j"` |
| `keys.section` | Move to a section. | keys with `command`, or `"none"` | `"command+m"` |
| `keys.remove` | Remove from the inbox. | keys with `command`, or `"none"` | `"command+delete"` |
| `keys.pause` | Pause a process. | keys with `command`, or `"none"` | `"shift+command+p"` |
| `keys.open_port` | Open a port in the browser. | keys with `command`, or `"none"` | `"command+return"` |
| `keys.who_has` | See what has a file open. | keys with `command`, or `"none"` | `"none"` |
| `keys.menu_bar` | Show a reading in the menu bar. | keys with `command`, or `"none"` | `"command+m"` |

## One thing at a time

`[items."NAME"]` changes one thing that Blast finds. NAME is a [command](#every-command), or the key that `blast search TEXT` prints for anything else, such as `app:com.apple.Safari`.

| Field | What it does |
| --- | --- |
| `title` | What Blast calls it |
| `words` | Other words that find it |
| `alias` | A short word of yours for it. It then comes first |
| `hotkey` | Such as `"control+option+left"`, or `"none"` |
| `hidden` | `true` leaves it out of search |

A hotkey is one or more of `control`, `option`, `shift` and `command`, and a key: a letter, a digit, a sign, `f1` to `f20`, `left`, `right`, `up`, `down`, `return`, `delete`, `escape`, `tab` or `space`. It needs `control`, `option` or `command`, unless it is an F key. Two things cannot have the same one. The hotkey that opens Blast is that of `blast.show`. You can change it, but not take it away.

## Themes

Make one in **Settings › Appearance › Make your own**. You pick three colors, and Settings wears them while you choose. Or in the terminal:

```sh
blast theme moss 0d130f e8f2e6 5fc27a --other
```

That is a name, a background, a color for text and one for everything that stands out. Blast works out the rest so that every word can be read. `--other` makes its light or dark side too. It never replaces a file that is there.

Then choose it in Settings › Appearance, or in `settings.toml`:

```toml
[look]
dark = "moss"
light = "moss-light"
```

A theme is a small file of colors, in the format of Omarchy’s `colors.toml`, so a file from there works as it is:

```toml
mode = "dark"
accent = "#e0885a"
selection = "#3a2a24"
muted = "#8a746a"
background = "#1d1614"
foreground = "#ecdcd2"
```

`accent`, `selection`, `muted`, `background` and `foreground` have to be there. If a color would make text hard to read, Blast makes it lighter or darker until it is not, and `blast config check` says which. If `foreground` and `background` are too close to each other, Blast refuses the theme.

A theme that you made in Settings can be changed there, for as long as you have not edited its file by hand. After that the file is yours, and Blast never writes over it.

These are optional:

| Name | What it is | Without it |
| --- | --- | --- |
| `caret` | The caret | `accent` |
| `focus` | Around the field that has the keyboard | `accent` |
| `chosen` | Behind the chosen one of several options | A quiet color made from `accent` |
| `typed` | What you type | `foreground` |
| `selection_foreground` | Details and keys on the picked row | `dark_foreground` |
| `cap` | Behind a key such as ⌘K | |
| `plate_top`, `plate_bottom` | The tiles behind Blast’s own icons, from top to bottom | Each tile has a color of its own |
| `plate_drawing` | The drawing on those tiles | White |
| `burn_ink` | Makes the picked row whole at its left, in this color, and lets it come apart into dots | One color, no dots |
| `burn_ash` | Behind those dots | `selection` |
| `burn_solid` | How much of the row is whole, from 0 to 1 | 0.34 |

It may also have `dark_background`, `darker_background`, `lighter_background`, `dark_foreground`, `light_foreground`, `bright_foreground`, `red`, `yellow`, `green`, `cyan`, `blue` and `magenta`.

`blast look theme.moss moss.png` draws a theme into a file.

## Quicklinks

`links.json` is a list of addresses and folders. `{query}` is what you type after the keyword. `keyword` is optional, and no two may be the same.

```json
[
  { "name": "Search Wikipedia", "keyword": "w", "target": "https://en.wikipedia.org/w/index.php?search={query}" },
  { "name": "Projects", "target": "~/code" }
]
```

## Shell commands

`commands.json` is a list of commands to run by name. What you type after the keyword is `$1`.

```json
[
  { "name": "Who uses this file", "keyword": "lsof", "command": "lsof \"$1\"" }
]
```

## Scripts

Put a script in any language into `scripts/` and make it executable (`chmod +x`). It shows up in search at once. Blast reads the header of [Raycast’s script commands](https://github.com/raycast/script-commands), so many of those work as they are.

```sh
#!/bin/sh
# @raycast.schemaVersion 1
# @raycast.title Free Space
# @raycast.mode compact
df -h / | awk 'END { print $4 " free" }'
```

## Hooks

An executable file in `hooks/EVENT/` runs after that event, for 10 seconds at most. It gets names, and never what is in something.

| Event | Its arguments |
| --- | --- |
| `theme.changed` | The name of the theme, then `dark` or `light` |
| `layout.saved` | The name of the layout |
| `awake.changed` | `on` or `off` |
| `settings.changed` | None |

## Every command

These are the names for `[items."NAME"]` and for [the terminal](guide.md#from-the-terminal). `note` adds a line to the inbox, and has a name here too.

| Group | Commands |
| --- | --- |
| Open a tool | `open.files` Search Files<br>`open.clipboard` Clipboard History<br>`open.processes` Processes<br>`open.ports` Ports<br>`open.this-mac` This Mac<br>`open.disk` Disk Space<br>`open.uninstall` Uninstall App<br>`open.menus` Search Menu Items<br>`open.emoji` Emoji and Symbols<br>`open.snippets` Snippets<br>`open.notes` Notes<br>`open.inbox` Inbox |
| Clipboard | `clipboard.pause` Pause Clipboard History |
| Inbox | `inbox.catch` Add Selected Text to the Inbox |
| Windows | `window.left-half` Left Half<br>`window.right-half` Right Half<br>`window.top-half` Top Half<br>`window.bottom-half` Bottom Half<br>`window.top-left` Top Left Quarter<br>`window.top-right` Top Right Quarter<br>`window.bottom-left` Bottom Left Quarter<br>`window.bottom-right` Bottom Right Quarter<br>`window.left-third` Left Third<br>`window.center-third` Center Third<br>`window.right-third` Right Third<br>`window.left-two-thirds` Left Two Thirds<br>`window.center-two-thirds` Center Two Thirds<br>`window.right-two-thirds` Right Two Thirds<br>`window.first-fourth` First Fourth<br>`window.second-fourth` Second Fourth<br>`window.third-fourth` Third Fourth<br>`window.last-fourth` Last Fourth<br>`window.left-three-fourths` Left Three Fourths<br>`window.right-three-fourths` Right Three Fourths<br>`window.maximize` Maximize<br>`window.almost-maximize` Almost Maximize<br>`window.maximize-height` Maximize Height<br>`window.maximize-width` Maximize Width<br>`window.center` Center<br>`window.center-half` Center Half<br>`window.larger` Make Larger<br>`window.smaller` Make Smaller<br>`window.next-display` Next Display<br>`window.previous-display` Previous Display<br>`window.full-screen` Toggle Full Screen<br>`window.minimize` Minimize<br>`window.restore` Restore |
| Your Mac | `system.lock` Lock Screen<br>`system.sleep` Sleep<br>`system.sleep-displays` Sleep Displays<br>`system.screen-saver` Start Screen Saver<br>`system.log-out` Log Out<br>`system.restart` Restart<br>`system.shut-down` Shut Down<br>`system.empty-trash` Empty Trash<br>`system.dark-mode` Toggle Dark Mode<br>`system.mute` Toggle Mute<br>`system.volume-up` Volume Up<br>`system.volume-down` Volume Down<br>`system.wifi` Toggle Wi-Fi<br>`system.bluetooth` Toggle Bluetooth<br>`system.keep-awake` Keep Awake<br>`system.pick-color` Pick Color<br>`system.eject-all` Eject All Disks<br>`system.show-desktop` Show Desktop<br>`system.hide-others` Hide Other Apps<br>`system.quit-all` Quit All Apps |
| Text formats | `format.json-pretty` Format JSON<br>`format.json-compact` Minify JSON<br>`format.upper` Change Case to UPPER<br>`format.lower` Change Case to lower<br>`format.title` Change Case to Title Case<br>`format.camel` Change Case to camelCase<br>`format.pascal` Change Case to PascalCase<br>`format.snake` Change Case to snake_case<br>`format.kebab` Change Case to kebab-case<br>`format.base64-encode` Encode Base64<br>`format.base64-decode` Decode Base64<br>`format.url-encode` Encode URL<br>`format.url-decode` Decode URL<br>`format.uuid` Generate UUID |
| Blast itself | `blast.show` Show Blast<br>`blast.hide` Hide Blast<br>`blast.settings` Blast Settings<br>`blast.quit` Quit Blast |
