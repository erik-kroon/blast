# blast

A launcher for macOS, written in Blood. [`docs/plan.md`](docs/plan.md) has the goal, the limits, the design, and the units of work. Read it before you change anything.

## Work here

- Read the Blood skill first: `~/.claude/skills/blood/SKILL.md`, then `references/language.md` and `references/traps.md` beside it. `blood guide ffi` covers calls into macOS.
- The compiler is 0.0.23, pinned in `workspace.blood`: `export PATH="$HOME/.blood/bin:$PATH"`. To move to another one, run `blood toolchain use VERSION` and `blood pkg update`, then read `share/migrations/UPGRADE.md` in that toolchain. A Mac that has never built blast needs `blood pkg fetch` once. In a sandbox that hides `/tmp`, set `BLOOD_CACHE_DIR`.
- While you work, run `blood test PACKAGE_FOLDER`. At the end, run `blood check`, `blood lint`, `blood test`, and `blood build blast.main -o build/blast`.
- Several agents share one temporary folder. Before anything else, run `export TMPDIR="$(mktemp -d)"` and work only in there. Never write to or remove a folder you did not make: one agent has already deleted another's.
- Try the app only with `build/blast start --test FOLDER`. `blast start` alone takes the person's hotkeys.
- A package that another one uses cannot have a `main` of its own. Put test programs in `app/probes.blood`.
- An Objective-C call written directly in `main` crashed once on Blood 0.0.19. A small program that does the same runs on 0.0.19 and 0.0.23, so this is no rule. If a test program crashes at its start, try the call in another function.
- Tests sit beside the code as `*_tests.blood`. Test what a user of the code can observe.
- Baseline on an Apple M6 with U4 and U12 merged: check and build take about 1 second each, and all tests take 6 seconds cold. If you double one of them, say why.

## Keep to your unit

- Edit only the folders your unit lists. Never edit `workspace.blood`, `core/`, `docs/plan.md`, or `package.lock`. If you need a change there, report it.
- Need another package? Add it to your own `package.blood`. Blood's own packages use `source: .Blood`.
- Each file starts with a `///` doc that says what it is for. Comment only what the code cannot say.

## Never disturb the person at this Mac

They are using it while you work.

- Never take keyboard focus, show a window on their desktop, press keys, or move their windows. Test windows sit at -20000, -20000 and refuse focus.
- Never read or write their clipboard, their notes, or their running apps' contents. Use a private pasteboard, a temporary home folder, and processes you started.
- Never quit, signal, or uninstall anything you did not create for the test.
- Never change a system setting. Check Restart, Shut Down, Log Out, Sleep, Lock, and Empty Trash up to the call, and do not make it.
- If a check needs a permission or a real press, leave its box unchecked and say what the person must do.

## Ask Erik first

Ask before you change what a key does, hide something that was visible, or change the agreed look in `docs/plan.md`. If you cannot ask, keep it as it is and report the idea.

## Rules for the code

- `blast.core.update` decides what needs a yes from the person (`asks_first`). A package that acts, acts at once, so nothing but an `Effect.Do` may call it.
- Blood only. No C, Objective-C, or Swift in the repository.
- You may adapt MIT code from Blood Type and Psychoscript. Name the project and its license in a comment beside the code. There is no `THIRD-PARTY.md`, and Erik does not want one: do not add it.
- Take no code from Tinycast (AGPL) or Pearcleaner (Commons Clause). Do not open their source.
- blast moves files to the Trash and never deletes a file that belongs to the user.
- `blast.core.update` performs nothing. Anything that waits happens on a worker, and its result comes back as an event.
- A null that C returns into a plain `Ref` stops the program. Use `Option<Ref>` for anything that may be null.

## Measure honestly

Give the number of runs, the median, the 99th percentile, and what limits the result. Check that the work really happened: the sandbox hides the display, the clipboard, other processes, and app icons, and a blocked call can look like a fast one.
