# Writing a Blast plugin

A plugin is a folder with `plugin.json` and `main.js`. It can add commands, rows in the main search, and actions on files, processes, clipboard items and selected text. It returns lists, details and forms as data, and Blast draws them.

A plugin has no access of its own. It asks `blast` for each thing by name, and Blast checks that `plugin.json` lists the permission and that the person allowed it. The first time a command needs something that they have not allowed, Blast shows them everything in `permissions`, in its own words, and they tick what they allow. The call waits for their answer. Nothing in the plugin's folder can grant a permission.

Saving any file in the folder reloads the plugin. If the new version has a mistake, Blast reports it and the last version that worked goes on.

## plugin.json

| Field | What it holds |
| --- | --- |
| `blast` | `1`, the version of this contract. Required |
| `name` | Required |
| `description` | |
| `commands` | Required, at least one. Each has `run` (the function in `main.js`) and `title`, and may have `words` (other words that find it) and `text` (what to type after it, for a command that takes typed text) |
| `actions` | Actions on other things. Each has `run`, `title` and `on`: `file`, `process`, `clip` or `selection`. The permission of the same name is needed. On `clip` and `selection`, `when` is optional: with `"error"` Blast offers the action only for text that looks like an error message, and with `"link"` only for one address of a web page. It looks at the first 20,000 bytes |
| `rows` | `{ "run": "threads", "every": 60 }`: the function that gives rows for the main search, and after how many seconds they are old |
| `permissions` | See below |
| `preferences` | Each has `id`, `title` and `type`: `text`, `secret`, `check`, `choice` (with `options`), `program` or `scheme` (both with `for`, see below). `default` and `needed` are optional. Secrets are kept in a file that only the person can read |

The folder's name is the plugin's id: letters, digits, `-` and `_`.

### Letting the person choose a program or an app

A person may have several programs of one name, or an app that was built from another and has links of its own. Two types of preference let them choose. `for` names the permission that the choice belongs to:

```
"permissions": ["run:t3", "open:t3code"],
"preferences": [
  { "id": "program", "title": "The t3 command", "type": "program", "for": "run:t3" },
  { "id": "scheme", "title": "What the app's links start with", "type": "scheme", "for": "open:t3code" }
]
```

- `program`: `blast.run("t3", ...)` starts the file that the person chose, and the first `t3` on the path until then. A shell, `env`, `xargs` and `osascript` cannot be chosen. The program does not get Blast's own permissions on this Mac. What it needs from macOS, it asks for itself.
- `scheme`: `blast.preferences.scheme` is what the person chose, and `t3code` until then. Start every link with it: `blast.preferences.scheme + "://threads/1"`.

The choice is part of the permission. When it changes, in the settings window or in the file behind it, Blast refuses the calls that need the permission until the person allows it again. Neither type can have a `default`, and a permission has one preference at most.

Some links act by themselves when they open. No plugin can list them, and no person can choose them:

| Links | What they do |
| --- | --- |
| `javascript` `vbscript` `data` `applescript` | Hold code |
| `file` | Open any file or program |
| `ssh` `telnet` `x-man-page` `iterm2` `warp` | Start a terminal, which connects or runs a command |
| `shortcuts` `shortcuts-production` `workflow` `kmtrigger` `btt` `hammerspoon` `alfred` `raycast` | Run a shortcut, a macro, a script or a command |
| `smb` `cifs` `afp` `nfs` `ftp` | Mount a disk from elsewhere |

## main.js

Export one function for each `run`. It gets `input` and `blast`, and may be `async`.

| `input` | |
| --- | --- |
| `query` | The typed text, for a command with `text` or a list with `search` |
| `values` | A form's values by field `id`. A check is `true` or `false` |
| `with` | What the row's action or the form carried in `with` |
| `item` | For an action: `{ kind: "file", path }`, `{ kind: "process", pid, name }`, `{ kind: "clip", text }` or `{ kind: "selection", text }` |
| `trial` | `true` when Blast only wants to see what the function shows |

A function returns nothing, or exactly one of these. All of them may have `title`, and `replace: true` to take the place of the screen before instead of going on top of it.

| Return | Shows |
| --- | --- |
| `{ list: [row], search, empty }` | Rows. Blast filters them as the person types, unless `search` names a function to call with `input.query`. `empty` is the text for no rows |
| `{ detail: "markdown", facts: [{ title, value }], actions }` | A page. Blast draws its headings, strong words, code, lists, quotes and lines. Of a link it shows the words, of a picture nothing, and it fetches neither. Six facts at most |
| `{ form: [field], text, submit: "save", button: "Save Note", summary, with }` | A form. `submit` names the function that gets `input.values`. `button` says what that does, and without it the button says `Continue`. With `summary`, fields that have `more: true` stay behind that one line until the person presses Change (⌘E or Tab): show what everyone needs, and say in the line what the rest is set to. `text` is optional: plain text above the fields, such as a message to answer. It scrolls, and Blast shows 512 KB of it and says so when there is more |
| `{ done: "Saved" }` | One line, for a second and a half, and then Blast closes. A key before that keeps it. If Blast is closed already, it says the line when it next opens. Throw an error for what went wrong: that stays until the person leaves |

- A row has `title`, and may have `detail`, `side` (at the right edge), `words` and `actions`.
- An action has `title` and one of `open: "https://..."`, `copy: "text"`, `paste: "text"`, or `run: "function"` with an optional `with: anything`. Return does the first, and ⌘↵ the second. The rest are in the menu.
- A field has `id`, `title` and `type`: `text`, `area` (longer text), `secret`, `check` or `choice`, whose `options` are texts or `{ value, title, detail }`: `value` is what the function gets, and `detail` is shown beside the title in a quieter color. A choice with one option is shown as plain text. `value`, `hint`, `needed` and `more` are optional. What the person typed is kept when they leave the form, until it is sent and the plugin says `done`, or they clear it. A `secret` is dropped when Blast closes. Put the fields that everyone needs first: the window has room for about seven, and scrolls to the rest.

The `rows` function returns `{ rows: [row] }`. These rows also need an `id` that stays the same for the same thing, and at least one action. `waiting: true` marks one that waits for the person, and Blast shows it first while nothing is typed. Blast keeps the rows and asks for new ones when it opens and they are old, so a slow answer never holds up a key press. It also keeps the moment when it asked, and says how old the rows are when that matters, so leave words such as "2 minutes ago" out of them.

## What Blast does for a plugin

Every call returns a promise. A refused call throws an error that says why. A command that can go on without what was refused should catch it: the person may allow some things and not others, and is asked once for each run.

| Call | Permission | |
| --- | --- | --- |
| `blast.open(address)` | `open` for web pages, `open:SCHEME` for another app's links | Opens it |
| `blast.copy(text)`, `blast.paste(text)` | `copy`, `paste` | The clipboard, and the app in front |
| `blast.web(address, { method, headers, body })` | `web:HOST` for each host, with `:PORT` if the address has one | Gives `{ status, headers, text, json() }`. Only `https`, except on this Mac. 30 seconds and 4 MB at most |
| `blast.run(program, [arguments], { input })` | `run:PROGRAM` | Starts the first program of that name on the path, or the one the person chose. Gives `{ code, text, errors }`. No shell reads the arguments. 60 seconds and 1 MB at most |
| `blast.folder()` | `folder` | The front window's folder when the person ran the command, or `null` |
| `blast.selection()` | `selection` | The text that was selected then, or `null` |
| `blast.turnOn({ title, run, every, awake })` | `background`, and `awake` to keep the Mac awake | Calls the function `run` every `every` seconds (10 or more) until `blast.turnOff()`, or until the person turns it off. An error it throws turns it off too |
| `blast.storage.get(name)`, `.set(name, value)`, `.remove(name)`, `.keys()` | none | 1 MB of JSON of the plugin's own |
| `blast.preferences` | none | The values by `id`. Not a promise |
| `console.log(...)` | none | A line in the plugin's log |

`open`, `copy`, `paste` and `turnOn` work only in a function that the person started, and not in `rows` or a timer.

## Limits

- `main.js` can load files beside it with `require("./name.js")`. There is no npm, Node, `import`, `fetch` or `setTimeout`.
- A function may compute for 2 seconds at a time. Waiting for Blast does not count.
- A variable outside the functions can go back to its first value between two calls. Keep what has to last in `blast.storage`.
- A list shows 1000 rows, and Blast keeps 200 rows for the main search.

## Check your work

Blast can check a plugin and show what a function returns without a window. In such a trial nothing is saved, and opening, copying, pasting, sending, running programs and turning things on are refused. Return made-up data when `input.trial` is true, so that there is something to see.

Each mistake has a fixed `code`, the `file` and `line`, `what` is wrong, the `closest` right name for a typing slip, and the `fix`:

`missing-file` `not-json` `unknown-field` `missing-field` `wrong-type` `bad-value` `duplicate` `unknown-permission` `permission-not-listed` `unknown-service` `not-available` `no-function` `bad-javascript` `too-large`, and for scripts also `template` and `not-executable`.

## A complete example

Reads Hacker News, and keeps stories for later with a note.

`plugins/hacker-news/plugin.json`

```json
{
  "blast": 1,
  "name": "Hacker News",
  "description": "Top stories, and the ones kept for later",
  "commands": [
    { "run": "top", "title": "Hacker News", "words": "hn tech news" },
    { "run": "kept", "title": "Stories for Later", "words": "hn reading list" },
    { "run": "add", "title": "Keep a Link for Later", "text": "Paste an address" }
  ],
  "rows": { "run": "today", "every": 300 },
  "permissions": ["web:hacker-news.firebaseio.com", "open", "copy"],
  "preferences": [
    { "id": "count", "title": "Stories to show", "type": "choice", "options": ["10", "30"], "default": "10" }
  ]
}
```

`plugins/hacker-news/main.js`

```js
const API = "https://hacker-news.firebaseio.com/v0/";
const SAMPLE = [{ id: 1, title: "Show HN: A launcher", url: "https://example.com", score: 120, by: "someone" }];

async function stories(input, blast) {
  if (input.trial) return SAMPLE;
  const ids = (await blast.web("https://hacker-news.firebaseio.com/v0/topstories.json")).json();
  const wanted = ids.slice(0, Number(blast.preferences.count));
  return Promise.all(wanted.map(async (id) => (await blast.web(API + "item/" + id + ".json")).json()));
}

exports.top = async (input, blast) => ({
  title: "Hacker News",
  empty: "No stories right now",
  list: (await stories(input, blast)).map((s) => {
    const url = s.url || "https://news.ycombinator.com/item?id=" + s.id;
    const story = { title: s.title, url };
    return {
      title: s.title,
      detail: s.by,
      side: String(s.score),
      actions: [
        { title: "Open", open: url },
        { title: "Keep for Later", run: "note", with: story },
        { title: "Copy Link", copy: url },
      ],
    };
  }),
});

exports.add = (input) => exports.note({ with: { title: input.query, url: input.query } });

exports.note = (input) => ({
  title: "Keep for Later",
  form: [
    { id: "note", title: "Note", type: "area", hint: "Why it is worth reading" },
    { id: "when", title: "Read it", type: "choice", options: ["Today", "Some day"], value: "Today" },
  ],
  submit: "keep",
  button: "Keep It",
  with: input.with,
});

exports.keep = async (input, blast) => {
  const kept = (await blast.storage.get("kept")) || [];
  kept.push({ ...input.with, ...input.values });
  await blast.storage.set("kept", kept);
  return { done: "Kept for later" };
};

exports.kept = async (input, blast) => ({
  title: "Stories for Later",
  empty: "Nothing kept yet",
  list: ((await blast.storage.get("kept")) || []).map((s) => ({
    title: s.title,
    detail: s.note,
    side: s.when,
    actions: [
      { title: "Open", open: s.url },
      { title: "Show Note", run: "show", with: s },
      { title: "Remove", run: "remove", with: s.url },
    ],
  })),
});

exports.show = (input) => ({
  title: input.with.title,
  detail: input.with.note || "No note.",
  facts: [{ title: "Read it", value: input.with.when }],
  actions: [{ title: "Open", open: input.with.url }],
});

exports.remove = async (input, blast) => {
  const kept = (await blast.storage.get("kept")) || [];
  await blast.storage.set("kept", kept.filter((s) => s.url !== input.with));
  return { ...(await exports.kept(input, blast)), replace: true };
};

exports.today = async (input, blast) => ({
  rows: ((await blast.storage.get("kept")) || [])
    .filter((s) => s.when === "Today")
    .map((s) => ({ id: s.url, title: s.title, detail: "Kept for today", waiting: true, actions: [{ title: "Open", open: s.url }] })),
});
```
