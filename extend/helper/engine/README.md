# Psychoscript's engine

An unchanged copy of `blood/psychoscript/src` from <https://github.com/anomalyco/psychoscript> at
`336a8a58be83523a3045b5095ba48cc81cdfa249`, without its `*_tests.blood` files. MIT: see `LICENSE`. Do not edit it here.

It is a copy because this commit cannot be a dependency yet. Blood can take a package from a folder of a repository,
but this one refuses four times on Blood 0.0.23, each time in upstream's `blood/psychoscript/package.blood` or beside it:

1. `Dep { name: "regex", caps: [] }` means a neighbour, and its `workspace.blood` is in `blood/`, not at the top. With
   `source: .Blood` in that line the package is fetched.
2. The package is called `psychoscript` and its code is in the namespace `ps`. A fetched package may only declare names
   under its own.
3. `caps: []`, while its code needs `.Clock` and `.Stdio`.
4. A test wires `std.sys.Clock.Live`, which only the project itself may do.

Tried on 2026-12-25 with 1, 2 and `.Clock` changed: 4 and `.Stdio` were what was left. Once upstream has all of it,
delete this folder and make it a `Dep` with `source: .Git { url, rev, path: "blood/psychoscript" }`. Until then the
other way is Blood Type's: its `scripts/deps.sh` fetches the same folder at a fixed commit into `pkg/`, which git
ignores, so every fresh checkout has to run the script before it can build.

Blood Type's patch for lost text literals is not needed: this commit has the same fix (`vm.blood`, "Root every
non-interned entry").

To check the copy, in a clone of Psychoscript, with `BLAST` set to blast's folder:

    mkdir /tmp/engine && git archive 336a8a58be83523a3045b5095ba48cc81cdfa249 blood/psychoscript/src | tar xf - -C /tmp/engine
    diff -r --exclude='*_tests.blood' --exclude=README.md --exclude=LICENSE /tmp/engine/blood/psychoscript/src "$BLAST/extend/helper/engine"

## Known limits of this version

- A `resolve` function does not keep its promise alive when the engine collects garbage. `runtime.blood` holds the
  promise of every call that waits. A test in `helper_tests.blood` covers it.
- Arrays, closures and maps are never reused within one engine. `Sandbox.renew` starts a fresh one now and then.
