# Blast plan

Blast is a launcher for macOS, written in Blood. One box finds anything on the Mac, and everything it finds offers the right actions. This plan describes the finished program first, then the units that build it.

A unit is one change with its own evidence. An owner works through its boxes in order. A unit is done when its **unit**, **live**, and **perf** boxes are all checked.

## The finished program

| Part | Contents |
| --- | --- |
| Things you find | Apps, files, settings pages, clipboard items, processes, ports, windows, menu items, snippets, emoji, notes, open Ardia tabs |
| Answers as you type | Math, units, currency, dates |
| Things you do | Window positions and saved layouts, system commands, keep awake, color picker, format tools, quicklinks, shell commands |
| Always on, if allowed | Clipboard history, text expansion |
| Your additions | Scripts in any language, and JavaScript plugins with their own screens |

Erik settled these on 2026-12-25:

- The layout is Mixed. Search and processes use one column. Files, clipboard, and uninstall use a list with a preview beside it.
- Blast may read the front window's folder and the selected text when it opens. It uses them once and never saves them.
- Blast runs scripts and also JavaScript plugins on [Psychoscript](https://github.com/anomalyco/psychoscript).
- The settings window follows the agreed mockup, and rows start as Roomy.
- What a person may like differently is a setting, with a default that is good without it: the look first (the shape, strength and dots of the picked row, tiles, how much of the desktop shows), then what Blast does (U26). Words stay readable whatever they choose.
- Blast's own look is called Blast (`blast/default`), in dark and light: black with red in it, and the square pixels of the icon. Dots show only on the picked row: it is whole at its left and comes apart toward its right, at the same places in every row, whatever its width or words. One ink, dots of one size. The fade leans forward, as if the row moved. There is no picture behind the rows. Red stands for Blast and for what is picked, so taking something away is amber. A theme file starts from the plain gray look and gets none of this unless it asks.
- Search includes the tabs open in Ardia.
- T3 Code is built in as the first plugin: start agents, answer the ones that wait, and keep the Mac awake until they finish.
- An agent can set up and extend Blast through text files and the command line.

Blast will not have AI chat, accounts, cloud sync, an extension store, temperature sensors, Space switching, or Windows and Linux versions.

## Limits

Every unit keeps these limits with every feature switched on.

| Limit | Fails when | Best figure so far |
| --- | --- | --- |
| Work per keystroke, p99 | over 4 ms | 3.4 to 3.7 ms, three runs of 783 keys in a throwaway panel |
| Hotkey to window listed by macOS, median | over 10 ms | 6 to 7 ms, 240 shows of an empty panel |
| Memory while hidden | over 40 MB | 31 MB. Tinycast showed 67 MB on the same Mac |
| CPU while hidden, helpers included, while four compilers work for a minute: `blast bench hidden` | over 0.1% of one core | 0.03 to 0.05%, five runs. It was 4.9% while Blast listed every folder that changed |
| Search after that, opened a second after the last file was saved: `blast bench hidden` | not right within 1 second, or a file is offered that is gone | 0.2 to 0.5 s, five runs |

## What the measurements decided

All figures come from throwaway programs on an Apple M6 with a 120 Hz display, on 2026-12-25.

| Finding | Decision |
| --- | --- |
| Blood calls AppKit, CoreText, and Carbon with no C file. 810 of 810 test keys reached a real text box and came back as the right text | All of Blast is Blood. It uses AppKit directly and does not use the `ui` package |
| Sending each frame as an image costs 3.4 ms. Sending it as an `IOSurface` costs 0.26 ms | Frames are drawn into shared surfaces |
| With test keys about 2 ms apart, the next of three surfaces was still in use almost every time | Draw only into a free surface. If none is free, keep the newest state and draw it at the next refresh |
| Showing a finished panel takes about one refresh | The panel is built once at startup, and the empty screen is drawn before the hotkey is pressed |
| A simple search over 159,041 names takes 2.4 ms at p99, and ranks `readme` wrong | Ranking gets its own test cases before any screen exists |
| 793,008 files under home share 161,426 names | The index stores each name once. Results group copies of one name |
| Psychoscript starts in 0.2 to 2 ms and returns 50 rows in about 0.1 ms. The test program peaked at 15 MB | Plugins are allowed, in a separate process that exits when idle |

## Design

### One shape for everything

The draft in this section compiles and passes its tests on Blood 0.0.19.

- `Kind` is a closed list of what Blast can find.
- `Hit` is one match: a kind, a position in that kind's own store, and a score. It takes 12 bytes, so a search can sort many thousands.
- `Row` is a match ready to draw. Only visible matches become rows.
- `Row.key` names the same thing in history, hotkeys, and the command line, such as `app:com.apple.Safari`.
- `Verb` is an action. `verbs(kind)` lists them, and the first is what Return does.
- `Event` goes into `update`, which returns `Effect` values. `update` never touches the disk, the clock, or macOS.
- `Phase` is `Hidden` or `Shown { screen, query, picked, menu, turn }`. A result that carries an old `turn` is dropped.

The alternative was a registry where each feature registers its own callbacks. Two facts ruled it out. Blood closures cannot be stored, and a closed list makes the compiler name every place a new kind is missing.

### Processes

| Process | Job | Lifetime |
| --- | --- | --- |
| `blast` | Window, search, clipboard watcher, hotkeys, command socket | Starts at login |
| `blast-index` | Lists files and writes one mapped index file | Exits when the file is written |
| `blast-plugins` | Runs JavaScript plugins, with no file or network access of its own | Starts on first use and exits after 60 idle seconds |

The main thread of `blast` owns all state. Workers send results back as events. No other thread writes state.

### Folders

Each folder is one Blood package with one owner per wave.

| Folder | Contents | May reach |
| --- | --- | --- |
| `core/` | Types, `update`, the command table | nothing |
| `hunch` | Matching, ranking, learned history: a library of its own, github.com/erik-kroon/hunch | nothing |
| `calc/` | Calculator, units, dates, currency | nothing. Rates arrive as data |
| `mac/*` | Every AppKit, CoreText, Accessibility, and Carbon call, in one package per area: `base`, `panel`, `apps`, `clipboard`, `access`, `trash`, `browser`, and later `menus`, `login`, `typing` | macOS |
| `files/` | Index format, search, live updates, `blast-index` | files |
| `procs/` | Processes, ports, totals | macOS process calls |
| `clips/` | Clipboard store and format tools | files |
| `windows/` | Positions and layouts as pure geometry | nothing |
| `remove/` | What an app leaves behind | files, read only |
| `extend/` | Quicklinks, scripts, shell, plugins, `blast-plugins` | processes, files, network by permission |
| `texts/` | Snippets, emoji, notes | files |
| `app/` | Screens, settings, startup, command line | all of the above |

### Rules for every unit

- Blood 0.0.23 only, as `workspace.blood` pins it. No C, Objective-C, or Swift files.
- Code may be adapted from Blood Type and Psychoscript, which are MIT. Name them in a comment beside the code.
- Take no code from Tinycast (AGPL) or Pearcleaner (Commons Clause).
- Files that Blast removes go to the Trash. Blast never deletes a user's file.
- A shell command runs only when the query starts with `>`, or from a command the user saved.
- Clipboard items that an app marks as concealed or temporary are never stored.
- Text files and other programs never grant access. Text expansion, plugin permissions, and reading clipboard history from the command line are turned on only in the settings window.
- Opening, closing, and key presses have no animation.
- Tests use a temporary home folder. No test reads the user's clipboard, files, or running apps.

## Order

```
Wave 0   U1 -> U2
Wave 1   U3  U4  U5  U6  U7  U8  U9  U10  U11  U12  U20  U21     (all need U1)
Wave 2   U13 (U2 U3 U6 U20) -> U14  U15  U16  U17  U18  U23  U24  U25 -> U26  U27 -> U28
Wave 3   U22 -> U19
```

Units in one wave edit different folders, so they can run at the same time. The screens of wave 2 share `app/`: each has files of its own, and adds one arm at a time to `Blast.fill`, `Blast.carry_out`, `Job`, `Done` and `Blast.land`. U1 creates every package that wave 1 fills, so wave 1 units never edit a shared file. After each wave, the integrator merges the units one at a time and runs the full check after each merge.

Erik picks the icon in U21, and reviews U2, U13, U14, U16, U18, U22, and U23 on screen before they count as finished, because each changes how Blast feels.

## Wave 0: the base

### U1 Workspace and core

- [x] Needs: nothing
- [x] Edits: `workspace.blood`, every `package.blood`, `core/`, `AGENTS.md`
- [x] Builds: the types above, `update`, the command table, and every package that wave 1 fills
- [x] Result: `blast help` lists every command from the table
- [x] Unit: every kind has verbs, an old `turn` is dropped, Escape goes back one step from every phase, and command names are unique
- [x] Live: run `blast help`. It exits 0 and names the same commands as the table
- [x] Perf: time a clean check and build. Baseline: see `AGENTS.md`. A later unit that doubles either one must say why

### U2 Window

- [x] Needs: U1
- [x] Edits: `mac/panel/`, `app/`
- [x] Builds: the panel, text box, event loop, hotkey, surfaces, light and dark themes, and Mixed layout, filled with the sample rows
- [ ] Result: Option-Space opens Blast, and typing changes the text
- [x] Unit: the surface pool never returns a surface that is in use, and layout numbers match at 1x and 2x
- [ ] Live: `blast snap SCREEN out.png` matches the agreed mockup for all five screens, light and dark. Type `schema` straight after the hotkey, 50 times. All 300 letters arrive
- [ ] Perf: `blast bench keys` and `blast bench show`. Baseline 3.7 ms p99 and 7 ms median. Fails over 4 ms or 10 ms

## Wave 1: the parts, without screens

### U3 Search

- [x] Needs: U1
- [x] Edits: `find/`, which is `hunch` now
- [x] Builds: matching, ranking, and learned history
- [x] Result: `find/cases.txt` lists what is typed and what must come first
- [x] Unit: every case passes, including `readme`, `schema`, initials such as `vsc`, accents, and an alias. Picking a result for `c` makes it first for `c`
- [x] Live: run the cases against the real app list and real file names. At least 95% of the expected results are first
- [x] Perf: search 161,426 names. Baseline 2.4 ms p99. Fails over 2 ms

### U4 Calculator

- [x] Needs: U1
- [x] Edits: `calc/`
- [x] Builds: Blood Type's calculator adapted to Blast, plus daily currency rates given to it as data
- [x] Result: `15% of 340`, `120 usd to eur`, and `3 days from now` give answers
- [x] Unit: exact decimals, unit conversions, leap days, time zones, and rates older than one day shown with their date
- [ ] Live: `blast calc "120 usd to eur"` matches the downloaded rate. With no network, it uses the saved rate and shows its date
- [x] Perf: time 1,000 queries, including ones that are not math. Fails over 0.2 ms p99

### U5 Files

- [x] Needs: U1
- [x] Edits: `files/`
- [x] Builds: `blast-index`, the mapped index, search over it, and live updates
- [x] Result: a new file appears in results within 2 seconds
- [x] Unit: create, rename, move, and delete each update the index. A damaged index is rebuilt. Ignore files and `~/Library` are skipped
- [x] Live: compare the index with a fresh listing of a 50,000-file test tree after 1,000 random changes. They match exactly
- [x] Perf: index the home folder. Fails if the index is over 25 MB, listing takes over 5 seconds, or a query takes over 2 ms p99

### U6 Apps and system commands

- [x] Needs: U1
- [x] Edits: `mac/apps/`
- [x] Builds: apps, settings pages, icons, opening things, system commands, keep awake, and the color picker
- [ ] Result: `blast run system.keep-awake` keeps the Mac awake until it is turned off
- [x] Unit: apps with two copies, apps in subfolders, and names in the user's language
- [x] Live: the app list matches the app folders on this Mac. Keep awake shows in `pmset -g assertions` and goes away. Restart and shut down are only checked up to their confirmation
- [x] Perf: list all apps and settings pages. Fails over 150 ms cold, or if icons use over 4 MB

### U7 Processes and ports

- [x] Needs: U1
- [x] Edits: `procs/`
- [x] Builds: processes grouped by app, listening ports, CPU and memory totals, quit, and force quit
- [x] Result: `:3000` finds the process that listens on port 3000
- [x] Unit: grouping, port matching, and a process ID that was reused is never signalled
- [x] Live: start a test server, find it by port, and quit it. A second one that ignores quit is force quit. Memory is within 5% of `ps`
- [x] Perf: refresh the full list. Fails over 20 ms, or if anything refreshes while the screen is closed

### U8 Clipboard

- [x] Needs: U1
- [x] Edits: `clips/`, `mac/clipboard/`
- [x] Builds: the watcher, the store, pinning, paste, and format tools for JSON, case, Base64, URLs, and UUIDs
- [x] Result: copied text, images, and files can be found again after a restart
- [x] Unit: concealed items are skipped, duplicates move to the top, old items expire, and each format tool round-trips
- [x] Live: on a private test clipboard, copy 100 mixed items, restart, and find all 100
- [x] Perf: watch for 10 minutes. Fails over 0.02% CPU. Search 10,000 items. Fails over 1 ms p99

### U9 Windows

- [x] Needs: U1
- [x] Edits: `windows/`, `mac/access/`
- [x] Builds: every position as a table row (halves, quarters, thirds, fourths, sizes, center, maximize, next display, and restore), saved layouts, and the window list
- [ ] Result: halves, maximize, and center have hotkeys. The rest are in search
- [x] Unit: every position on one and two displays, with gaps, and with a window that refuses its size
- [ ] Live: move a test window through every position. Its frame is within 2 points of the target
- [x] Perf: time each move. Fails if Blast's own work is over 5 ms

### U10 Uninstall

- [x] Needs: U1
- [x] Edits: `remove/`, `mac/trash/`
- [x] Builds: finding what an app leaves behind, adapted from Blood Type, with sizes and reasons
- [x] Result: certain files start ticked, and uncertain ones do not
- [x] Unit: an app whose ID begins with another app's ID, a second copy of an app, a company-wide ID, and system apps
- [x] Live: install a made-up app with 12 files in a temporary home. All 12 are found, nothing else is, and all return from the Trash
- [x] Perf: scan for one app. Fails if the list takes over 200 ms. Sizes may arrive later

### U11 Scripts and plugins

- [x] Needs: U1
- [x] Edits: `extend/`
- [x] Builds: quicklinks, shell commands, scripts in Raycast's open script command format, and `blast-plugins`
- [x] Result: a script in the scripts folder appears as a command with no restart
- [x] Unit: arguments are passed without a shell, a plugin without a permission is refused, and an endless loop is stopped
- [x] Live: run 10 of Raycast's public scripts and one plugin that shows a list. Kill `blast-plugins` during a call, and Blast stays usable
- [x] Perf: open a plugin's list. Fails over 50 ms cold or 5 ms warm, or if `blast-plugins` is alive after 90 idle seconds

### U12 Snippets, emoji, and notes

- [x] Needs: U1
- [x] Edits: `texts/`
- [x] Builds: snippets with placeholders, emoji and symbols with recents, and notes as Markdown files in a folder the user owns
- [x] Result: `note buy milk` adds a line to a file that any editor can open
- [x] Unit: placeholders, emoji skin tones, and a note changed by another program is never overwritten
- [ ] Live: edit one note from Blast and from a second program. Both changes survive
- [x] Perf: search every emoji. Fails over 0.5 ms p99

### U20 Ardia tabs

- [x] Needs: U1
- [x] Edits: `mac/browser/`
- [x] Builds: the list of tabs open in Ardia, and switching to one, copying its link, and closing it
- [ ] Result: typing part of a page's title or address finds the open tab, and Return brings it forward
- [x] Unit: private windows are never listed. Titles and addresses never reach the disk, a log, or learned history. A tab that has closed since it was listed is reported, and nothing else is closed
- [ ] Live: with a stand-in for Ardia, list, switch, and close. The real one needs Erik to allow it once in macOS
- [ ] Perf: list 200 tabs. Fails over 50 ms, if the wait ever holds up the window or a key press, or if Blast starts Ardia

### U21 Name mark and icon

- [ ] Needs: nothing
- [ ] Edits: `brand/`
- [ ] Builds: several different directions for the app icon and the menu bar icon, then a finished set of the one Erik picks
- [ ] Result: one page that shows every direction at real sizes on light and dark desktops
- [ ] Unit: each icon can be told apart at 16 pixels, and the menu bar icon works in one color
- [ ] Live: Erik picks one
- [ ] Perf: the finished icon files are under 1 MB

## Wave 2: screens and behavior

### U13 Main search

- [x] Needs: U2, U3, U6, U20
- [x] Edits: `app/`. Remove `app/samples/` and `app/samples.blood`, which hold other companies' icons, once no screen needs them
- [x] Give `find` each settings place with the page it is `within`, and put tabs in as `.Private`
- [x] Builds: the main screen over every source, the actions menu, aliases, and results that use the front window's folder and selected text
- [ ] Result: with `~/blast` in front, `readme` finds Blast's own file first
- [x] Unit: no context reaches the disk or a log, and the app works fully when macOS refuses Accessibility. Results that arrive late are added below and never move the first row or the row under the pointer. A key makes Blast forget a learned result. While a modifier is held, the picked row names the action that Return would do
- [x] Live: run the U3 cases by typing them in the real window
- [x] Perf: `blast bench keys` with every source on. Fails over 4 ms p99

### U14 Tool screens

- [x] Needs: U13, U5, U7, U8, U10
- [x] Edits: `app/files.blood`, `app/clipboard.blood`, `app/processes.blood`, `app/uninstall.blood`
- [x] Builds: the four tool screens with previews
- [x] Result: each screen matches the agreed mockup
- [x] Unit: arrow keys, ticks, filters, and empty and error states on each screen. A file that needs Full Disk Access shows no size, because reading it would put a question on the screen
- [x] Live: finish one whole task on each screen using only the keyboard, with test data. Not yet by a person: the real Paste, Quick Look, and the permission questions
- [x] Perf: open each screen. Fails if the first rows take over 8 ms
- [x] Memory: 31 MB hidden with everything loaded, at most 40 MB right after all four tools were used, and 34 MB half a minute later. The limit is 40. The hidden window lets macOS have its last picture too, and draws it anew in the rare case that it was taken. What is left after heavy use is the scratch memory of extra workers, 1 MB each, which leave by themselves

### U15 Text and menu screens

- [x] Needs: U13, U9, U12
- [x] Edits: `app/emoji.blood`, `app/snippets.blood`, `app/notes.blood`, `app/menus.blood`. `mac/menus/` is done
- [x] Menu items go into `find` as `.Private`, because their titles can hold the names of pages and documents
- [x] Builds: emoji, snippet, and note screens, search over the front app's menus, and search over the icons at the right of the menu bar, from every app
- [x] Kept: what someone wrote in a note or snippet outlasts Blast's window, and its row says `Not saved yet`. It is lost if Blast itself ends
- [ ] Result: `export` finds and presses the front app's export item. An app's menu bar icon opens from search
- [x] Unit: a menu item that has gone is reported and nothing else is pressed. An icon that macOS keeps off screen, for example behind the notch, either opens or says why it cannot
- [ ] Live: press an item in a test app from its menu search. So far only with a stand-in app
- [ ] Perf: read a large app's menus without blocking typing. Fails if a keystroke takes over 4 ms p99 during the read. So far only with 4,000 made-up items: 3.1 ms p99

### U16 Settings

- [ ] Needs: U13
- [ ] Edits: `app/settings.blood`, `app/config.blood`, `mac/login/`
- [ ] Builds: the settings window, a plain text settings file, hotkey recording, permissions (Accessibility, Full Disk Access, clipboard, and Automation), themes, and opening at login
- [ ] The file: holds only what the user changed. An entry with a built-in command's name changes only the fields it gives, such as its title, words, or hotkey. Blast writes a schema beside the file, and its own edits keep the user's comments and order
- [ ] Themes: one small color file each. Blast also reads Omarchy's `colors.toml`
- [ ] Result: an edit in the window appears in the file, and the reverse
- [ ] Unit: one bad entry is reported with its line and skipped, and the rest apply. A file that cannot be read keeps the last good settings. A setting that grants access is refused in the file. Plugin permissions are sealed with a key in the keychain, and only this window calls `Grants.allow`
- [ ] Live: change every setting in the window, restart, and compare
- [ ] Perf: hidden memory after the settings window closes. Fails if it stays over 2 MB above the figure before it opened

### U17 Command line

- [ ] Needs: U13
- [ ] Edits: `app/cli.blood`, `app/socket.blood`
- [ ] Builds: `scripts/bundle`, which makes a `Blast.app` with its helpers inside, signed with the certificate it is given or for this Mac only
- [ ] Builds: every command from the table over a socket that only the user can open, with `--json`. Both ends check that the other runs as the same user
- [ ] Hooks: a script in `hooks/EVENT/` runs after that event, such as a theme change, a saved layout, or keep awake. It gets names, never contents. A hook that fails or hangs is reported and does not hold up Blast
- [ ] For agents: `blast look SCREEN|PLUGIN|THEME out.png` draws what the user would see without showing it. `blast config check` reports mistakes. `blast skill` prints a guide that says what to edit, what not to touch, and how to check the result
- [ ] Errors: each has a fixed code, names the closest match for a typing mistake, and gives the command that fixes it when there is one
- [ ] Result: scripts and agents can drive Blast
- [ ] Unit: every command in the table has a command line form. Clipboard contents are refused until the user allows them in settings
- [ ] Live: search, run, and read back state from a shell. A fresh agent that has only `blast skill` adds a quicklink, a theme, and a plugin, and checks each with `blast look`
- [ ] Perf: `blast search slack`. Fails over 15 ms, start to finish

### U18 Text expansion

- [ ] Needs: U12, U16
- [ ] Edits: `app/expand.blood`. `mac/typing/` is done
- [ ] Builds: snippet keywords that expand in any app. It is off until the user turns it on
- [ ] Result: typing `;sig` in a test app writes the signature
- [ ] Unit: typed text is kept only as long as the longest keyword and is never saved
- [ ] Live: expand in a test text field. Nothing is read in a password field
- [ ] Perf: time added to each key press in other apps. Fails over 0.1 ms p99

### U23 T3 Code

- [x] Needs: U11. Showing it in Blast needs U13
- [x] Edits: `plugins/t3/`
- [x] Builds: a JavaScript plugin that ships with Blast and talks to T3 Code through its `t3` command, for T3 Code and for apps built from it
- [x] Start: type a task and press Return. The project is the one that holds the front window's folder, and the person can pick another. Selected text or a copied error can be added, and the form shows exactly what will be sent
- [ ] Answer: threads that wait for the person come first on the empty screen. `t3` does not print the question, so the row shows the agent's last message and says that it is that. The answer is typed in Blast
- [x] Find: threads by title. If T3 Code offers no way to open one thread, its project opens instead, and the row says so
- [x] Ask an agent: an action on processes, files, clipboard items, and selected text
- [ ] Also: usage limits with the time they reset, saved prompts from snippets, keep awake until every running agent has finished, and an agent layout with T3 Code on the left and Ardia on the right
- [x] Unit: with a stand-in for `t3`, every command, a slow answer, a failure, and T3 Code not running. Nothing is sent before the person presses Return, and thread text is never saved by Blast
- [ ] Live: start a thread in a test project, answer its question, and settle it. Keep awake ends within one minute after the last agent
- [ ] Perf: no key press waits for `t3`. Fails if the thread list is over 30 seconds old when Blast opens without saying so

### U24 Extensions on screen

- [x] Needs: U13, U11, U12
- [x] Edits: `app/`
- [x] Builds: quicklinks, saved commands, `>` commands, scripts, snippets, and plugins in the main list. The output of a command as it arrives, with a way to stop it. The lists, details, and forms of plugins. The plugins that ship with Blast
- [x] Result: `g blood language` searches the web, `> ls` shows its output, and "Start an Agent" shows its form
- [x] A plugin asks in Blast's own window when it first needs something, with nothing ticked, and what was ticked goes to the same sealed store as in Settings
- [x] The settings window lists `Plugin.asks` with `permission_text` and passes exactly what it showed to `Grants.allow`. Actions appear only when `PluginOffer.fits` says so, and a form's text scrolls above its fields
- [x] Unit: a plugin's text is drawn as plain text. Rows older than 30 seconds say how old they are. Leaving a form keeps what was typed until Blast closes
- [x] Live: one of each, with the keyboard alone, with stand-ins
- [ ] Live, by Erik: a real link in the browser, the real keychain, and real threads of T3 Code
- [x] Perf: no key press waits for a script or a plugin

### U25 Icons and Appearance

- [x] Needs: U16, U21
- [x] Builds: the seven icons that Erik kept, drawn by Blast itself from one set of dots, with Glow as the one it comes with. The app, the menu bar and Blast's own rows use them. A page for the look in Settings, with real pictures of every theme, icon and row
- [x] Unit: every icon at every size has the same dots as the agreed drawing. An open page that changes in place is the same picture as one drawn anew
- [x] Live: choosing by mouse and keyboard, saved in the settings file. A chosen icon shows inside Blast alone, because changing it in Finder breaks the app's signature

### U27 Settings in dots

- [x] Needs: U25
- [x] Edits: `mac/settings/`, `mac/panel/` for shared drawing, the look settings in `app/`
- [x] Builds: Settings wears the person's theme, ground to text, and its controls are made of the same dots as the picked row: the open page, switches, choices side by side, sliders. Erik chose "Controls too", without dots in the header
- [x] It follows at once when the theme, the shape, the strength or the dots change, so the window is its own preview
- [x] The person can have it with dots, without, or in macOS's own look
- [x] Quieter: an empty hotkey is a word and not a box, and the shapes of the row take a third of the room they did
- [x] Unit: every word can be read and every control told from its ground, in each theme that ships and in odd theme files. With Increase Contrast, no dots. With Reduce Motion, nothing moves
- [x] Live: every control by mouse, by keyboard and as VoiceOver hears it, the same as before, in the real window off screen
- [ ] Live, by Erik: how it looks and moves on a display. The open list of a menu is macOS's own and keeps the accent color of the Mac
- [x] Perf: a page change under 16 ms of its main thread, and a slider under 4 ms for each step. Measured: 2 to 6 ms at the median, Appearance 4.6 where it was 39.9, and 0.35 ms for a step

### U28 A theme of your own

- [x] Needs: U27
- [x] Edits: `app/`, `mac/settings/`
- [x] Builds: "Make your own" beside the themes. It starts from the one in use, asks for three colors, works out the others so that everything can be read, and shows each change at once. The result is an ordinary file in `themes/`, to edit further or to share
- [x] The maker itself, in `app/theme_maker.blood`, and `blast theme NAME BACKGROUND TEXT COLOR` for people who like a command and for agents. From the three colors of Blast's own look it makes that look
- [x] Unit: any three colors give a theme in which every word can be read and the picked row can be seen, and Blast's own reader finds nothing to correct in it
- [x] Live: a theme made, renamed, changed and removed with the keyboard alone. Removing one moves its file to the Trash
- [x] Settings itself wears the theme while it is made, so the window is the preview. Nothing is saved before the person says so, and leaving keeps what they chose until Blast ends
- [x] The three colors stay in the file, so that a theme made here can be changed here. One that a person has edited by hand is opened as text, and never written over
- [x] Its light or dark side is made with it, and each is put to use where it belongs
- [x] A theme without a color for chosen options gets a quiet one, and not its full accent
- [x] Perf: a new color shows in 2 to 6 ms of the window's main thread
- [ ] Live, by Erik: macOS's own color panel, with its picker for any color on the screen, and Remove with the real Trash
- [x] A name such as "Night Sky" becomes `night-sky` by itself, and the page says so

### U26 Your own way

- [x] Needs: U24, U25
- [x] Edits: `app/`, `core/` for the order of actions
- [x] What Return does, for each kind: paste or only copy a clip, open a file or show it in Finder. The keys of the actions, like every other hotkey
- [x] What shows when Blast opens: rows that are pinned to the top, how many suggestions, the selected text, waiting agents, each on or off and in the person's order
- [x] What search shows: which kinds, in which order, how many of each, and files among the results or only behind Tab
- [x] What comes when nothing is found: search the web with the engine they name, search files, or start an agent with the text
- [x] The window: how tall, where on the display, and the preview beside a list on or off for each screen
- [x] What asks first. What can be undone need not. What cannot always does
- [x] The commands of window positions and text formats that show: those with a hotkey or a past use, and the rest behind one row each, or all of them
- [x] Processes by CPU or by memory first. The person's own currency and units first in the calculator
- [x] Apps in which Blast's hotkeys do nothing
- [x] Result: each has a default that nobody has to change, a row in Settings with a picture where one helps, a line in the settings file, and a place in `blast skill`. The pages stay short: what few people change is behind "More"
- [x] Unit: every setting changes what it says and nothing else, and a value that makes no sense is refused with its line
- [ ] Live, by Erik: hotkeys that rest in an app, ⌘Z after a real file went to the Trash, and where the window opens on a display
- [ ] Rows that are put in order by dragging. For now Settings has Move Up and Move Down
- [x] Perf: 1.4% more instructions for the same 3,120 keys than before. Times on this Mac differ more than that from run to run, so compare instructions and not milliseconds

## Wave 3: the whole program

### U31 Habits

- [ ] Needs: U22, and the list from a trial of every habit people bring from Spotlight, Raycast, Alfred and macOS
- [x] One step past the last row comes to the first, and the other way round, in the actions menu too. A page stops at the end
- [x] ⌘, opens Settings from anywhere, at the page about what is on the screen
- [ ] The rest of the list, best first. Erik decides what would change an agreed key or something visible

### U29 One definition for each setting

- [x] Needs: U26, U28
- [x] Edits: `app/config.blood`, `app/defaults.blood`, `app/settings_pages.blood`, `app/settings_window.blood`
- [x] Builds: a setting is named once, with its default, its limits, what is offered, and how it is read and written. The file, the schema, the check, `blast skill` and the window read that. Today one is spelled out in up to five places, and two of them disagree: the file takes a gap between windows of up to 64, and the slider stops at 24
- [x] First a proof with five settings of different kinds. If Blood does not let it come out shorter and safer than now, stop there and say so
- [x] Unit: the compiler or a test names a setting that is missing anywhere. The file, the schema and the skill come out the same as before, letter for letter
- [x] Result: 54 settings in one table in `app/definitions.blood`, and the three families that come from tables. A definition that is missing is named by the compiler, and a row or a name that is missing by a test

### U30 One module that knows a job, and one that knows a question

- [ ] Needs: U22
- [ ] Edits: `app/jobs.blood`, `app/run.blood`, `app/keepers.blood`, `app/rehearse.blood`, `app/snap.blood`, and the tool screens
- [x] What a job touches is named for every kind, and the compiler asks about a new one. A test cannot reach the person's clipboard or files through a kind that nobody thought of
- [x] Builds: a job's worker, its order and its stand-in in one place, and the starting and closing of the workers with them
- [x] Builds: what waits for its rows in one place for files, the clipboard, processes and search: an answer that is too old, keys that are held, the next page, and when nothing found is certain. Processes still never move a row, and search never waits
- [ ] Unit: late answers, without a screen

### U22 Design pass

- [x] Needs: every unit in waves 1 and 2
- [x] Edits: drawing and layout in `mac/panel/` and `app/`
- [x] Builds: a review of every screen with the `apple-design`, `emil-design-eng`, and `better-ui` skills, each read in full, and the fixes. Their web advice is carried over to Blast's own drawing
- [x] Method: draw every screen in every state (empty, one row, full, long names, error, no permission), light and dark, Roomy and Compact, at 1x and 2x. List the findings by how much a user would notice them, fix them, and draw each one again
- [x] Result: before and after pictures of each fix
- [x] Unit: spacing, corner sizes, type sizes, and colors come from one table, with no loose numbers in the drawing code
- [ ] Live: Erik compares the real screens with the agreed mockups. The layout and keys stay as agreed
- [x] Perf: all four limits still hold
- [ ] For Erik to decide: whether Return does nothing while a command runs, whether "Command" stays at the end of every command's row, whether the first action beside a list stays as strong as the picked row, and whether previews of Markdown files are drawn as pages too
- [ ] Live, by Erik: the window on a display with its blur, and VoiceOver by ear

### U19 Proof and install

- [ ] Needs: everything, with U22 last
- [ ] Edits: `scripts/`, `README.md`
- [ ] Builds: a signed `Blast.app` and the final measurements. Its `Info.plist` says why Blast controls other apps, and the signature allows it, or macOS refuses without asking
- [ ] Result: Erik can quit Tinycast
- [ ] Unit: the full test suite passes from a clean checkout
- [ ] Live: the ranking cases, one task per screen, and a restart of the Mac
- [ ] Perf: all four limits, with every feature on, five runs each. Compare with Tinycast on the same Mac on the same day

## Needs Erik

1. Approve a signing certificate in the keychain. Without one, macOS can forget Blast's permissions after each build.
2. Grant Accessibility for window moves, pasting, menus, and reading the selected text. Grant Full Disk Access for all files and leftovers.
3. Allow Blast to read the clipboard. macOS asks before an app reads it in the background, and history stays empty until the answer is to always allow.
4. Pick the hotkey. The plan uses Option-Space.

## Not proven yet

- The time from pressing the hotkey to macOS telling Blast. No test has measured it.
- The cost of background blur. The test panel sat off the desktop, so macOS did not draw it.
- Finding the current folder in every terminal and editor. If an app does not report one, Blast ranks as if it had no folder.
- VoiceOver. Blast draws its own rows, so U2 must also describe them to macOS.
- Memory with everything on. The 40 MB limit is a goal.
