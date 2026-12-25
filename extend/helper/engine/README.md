# Psychoscript's engine

An unchanged copy of `blood/psychoscript/src` from <https://github.com/anomalyco/psychoscript> at
`336a8a58be83523a3045b5095ba48cc81cdfa249`, without its `*_tests.blood` files. MIT: see `LICENSE`. Do not edit it here.

Blood's package manager cannot pin this commit. `blood pkg lock` answers "workspace dependency 'regex' requires
workspace.blood at the fetched repository root", because the engine names `regex` as a neighbour and keeps its
`workspace.blood` in `blood/`. When upstream's `package.blood` says `Dep { name: "regex", source: .Blood, caps: [] }`,
delete this folder and add this to `extend/helper/package.blood`:

    Dep { name: "psychoscript", source: .Git { url: "https://github.com/anomalyco/psychoscript", rev: "...", path: "blood/psychoscript" }, caps: [] }

Blood Type's patch for lost text literals is not needed: this commit has the same fix (`vm.blood`, "Root every
non-interned entry").

To check the copy, in a clone of Psychoscript, with `BLAST` set to blast's folder:

    mkdir /tmp/engine && git archive 336a8a58be83523a3045b5095ba48cc81cdfa249 blood/psychoscript/src | tar xf - -C /tmp/engine
    diff -r --exclude='*_tests.blood' --exclude=README.md --exclude=LICENSE /tmp/engine/blood/psychoscript/src "$BLAST/extend/helper/engine"

## Known limits of this version

- A `resolve` function does not keep its promise alive when the engine collects garbage. `runtime.blood` holds the
  promise of every call that waits. A test in `helper_tests.blood` covers it.
- Arrays, closures and maps are never reused within one engine. `Sandbox.renew` starts a fresh one now and then.
