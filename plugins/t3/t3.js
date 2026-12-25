// Runs the `t3` command and reads what it prints. Nothing from a thread is kept here or in storage.
const { visible, line } = require("./text.js");

// What went wrong, so that the caller can tell the cases apart:
// `off` T3 Code is not running, `gone` no such project, `late` it took too long, `big` too much output, `old` this
// version of t3 has no such command.
const trouble = (kind, text) => Object.assign(new Error(text), { kind });

const KINDS = [
  ["off", /No running T3 Code server|requires a running T3 Code server/],
  ["gone", /No T3 Code project matches/],
  ["late", /took longer than/],
  ["big", /wrote more than/],
  ["old", /unknown (sub)?command/i],
];
const kindOf = (text) => (KINDS.find((k) => k[1].test(text)) || ["other"])[0];

// ---- what this version can do

const NEW = ["thread settle", "project add"]; // not in every version that blast has met
const LEARNT = 2; // what is asked of a version now; with an older number it is asked again

// The names that a help text lists.
const listed = (help) => Array.from((visible(help).split(/^SUBCOMMANDS\s*$/m)[1] || "").matchAll(/^ {2}([a-z][a-z-]*) {2,}\S/gm), (m) => m[1]);

// Keeps what `--help` lists, and asks again only when the version is another one.
exports.learn = async (blast) => {
  const ask = async (...args) => (await blast.run("t3", args)).text;
  const kept = await blast.storage.get("t3");
  const version = line(await ask("--version"), 200);
  if (kept && kept.version === version && kept.learnt === LEARNT) return;
  const [all, threads] = [listed(await ask("--help")), listed(await ask("thread", "--help"))];
  const projects = all.includes("project") ? listed(await ask("project", "--help")) : [];
  await blast.storage.set("t3", { version, learnt: LEARNT, can: all.length && threads.length ? [...all, ...threads.map((n) => "thread " + n), ...projects.map((n) => "project " + n)] : null });
};

// Whether this t3 has a command, such as `can("thread settle")`. When its help cannot be read, it is taken to have
// all but the newest.
exports.abilities = async (blast) => {
  if (!(await blast.storage.get("t3"))) try { await exports.learn(blast); } catch (e) { /* The command itself will say what is wrong. */ }
  const { can } = (await blast.storage.get("t3")) || {};
  return (what) => (can ? can.includes(what) : !NEW.includes(what));
};

// The line of an error output that says what went wrong, without the stack and the noise around it.
const reason = (errors) => {
  const lines = visible(errors).split("\n").map((l) => l.trim())
    .filter((l) => l && !/^at |^ERROR$|trust settings of system certificate|^[{}\])]+[,;]?$/.test(l));
  const named = lines.map((l) => /\b[A-Z]\w*Error: (.+)/.exec(l)).find(Boolean);
  return line(named ? named[1] : lines.pop() || "t3 failed and did not say why", 1000);
};

// With the data folder of the app, if the person named one.
const whole = (blast, args) => { const folder = (blast.preferences.folder || "").trim(); return folder ? [...args, "--base-dir", folder] : args; };

const run = async (blast, args, input) => {
  let answer;
  try {
    answer = await blast.run("t3", whole(blast, args), input === undefined ? {} : { input });
  } catch (e) {
    if (/no program called t3/.test(e.message)) throw trouble("other", "There is no t3 command on this Mac's path. T3 Code's installation guide says how to add it, or choose it for T3 Code in blast's settings.");
    throw trouble(kindOf(e.message), e.message);
  }
  if (answer.code === 0) return answer.text;
  const why = reason(answer.errors);
  const kind = kindOf(why);
  throw trouble(kind, kind === "old" ? "This version of t3 cannot do that. Update T3 Code." : why);
};

const UNKNOWN = "t3 answered with something this plugin does not know. T3 Code and blast may be too far apart in age.";
const json = (text) => {
  const found = text.split("\n").reverse().find((l) => l[0] === "{" || l[0] === "[");
  try { return JSON.parse(found); } catch (e) { throw trouble("other", UNKNOWN); }
};

const RUNS = {
  queued: "Queued", preparing: "Working", starting: "Working", running: "Working", waiting: "Working",
  idle: "Idle", completed: "Done", failed: "Failed", interrupted: "Stopped", cancelled: "Stopped", rolled_back: "Rewound",
};
exports.state = (status) => RUNS[status] || "Unknown";
const LIVE = ["queued", "preparing", "starting", "running", "waiting"];
const ID = /^[A-Za-z0-9][A-Za-z0-9:._-]{0,150}$/;
const LINK = /^https?:\/\/[^/]+\/threads\/([\w%.-]+)\/([\w%.-]+)$/;

// The part of a thread's link that names the environment.
const environment = (link, id) => {
  const found = LINK.exec(link || "");
  try { return found && decodeURIComponent(found[2]) === id ? found[1] : ""; } catch (e) { return ""; }
};

const thread = (t, project) => {
  const asks = t.waitingForInput === true && !t.movedTo;
  const live = LIVE.includes(t.status) && !asks && !t.movedTo;
  return {
    id: t.threadId, title: line(t.title, 400) || "Untitled thread", project: project.name, folder: project.folder, projectId: t.projectId,
    asks, live, settled: t.settled === true && !live && !asks, updated: t.updatedAt || "",
    state: asks ? "Needs input" : t.movedTo ? "Moved away" : t.settled && !live ? "Settled" : RUNS[t.status] || "Unknown",
    env: environment(t.link, t.threadId), provider: line(t.providerInstanceId, 100), model: line(t.model, 100),
  };
};

// The threads of one project, newest first. With so many that their JSON is too long for blast, the plain list is
// read instead, which has no times and no links.
exports.list = async (blast, project) => {
  const args = ["thread", "list", "--project", project.id || project.folder];
  try {
    const all = json(await run(blast, [...args, "--json"]));
    if (!Array.isArray(all)) throw trouble("other", UNKNOWN);
    return all.filter((t) => t && ID.test(t.threadId)).map((t) => thread(t, project));
  } catch (e) {
    if (e.kind !== "big") throw e;
  }
  const found = Array.from((await run(blast, args)).matchAll(/^(\S+)  (needs input|\S+) *  (.*)$/gm));
  return found.filter((f) => ID.test(f[1])).map((f) => thread({ threadId: f[1], title: f[3], status: f[2] === "needs input" ? "running" : f[2], waitingForInput: f[2] === "needs input" }, project));
};

// A thread and its last messages. `asks` says what it waits for: `question`, `questions` or `approval`.
exports.show = async (blast, id, count) => {
  const got = json(await run(blast, ["thread", "show", id, "--messages", String(count), "--json"]));
  if (!got.thread || !Array.isArray(got.messages)) throw trouble("other", UNKNOWN);
  const asked = (got.thread.pendingQuestionRequestIds || []).length;
  const asks = asked > 1 ? "questions" : asked === 1 ? "question" : got.thread.pendingRequestCount > 0 ? "approval" : "";
  return { thread: got.thread, messages: got.messages.map((m) => ({ role: m.role, text: visible(m.text) })), error: got.error ? visible(got.error) : "", asks };
};

// Messages go in as input, so that no other program can read them in the list of processes.
exports.send = async (blast, id, text) => json(await run(blast, ["thread", "send", id, "-", "--json"], text));

exports.launch = async (blast, project, text, { base, provider, model }) =>
  json(await run(blast, ["thread", "start", project, "-", "--json", ...(base ? ["--worktree", base] : []), ...(provider && model ? ["--provider", provider, "--model", model] : [])], text));

exports.settle = async (blast, id) => {
  try {
    if (json(await run(blast, ["thread", "settle", id, "--json"])).settled === true) return;
  } catch (e) {
    if (e.message !== UNKNOWN && e.kind !== "old") throw e;
  }
  throw trouble("other", "This version of t3 cannot settle a thread. Update T3 Code.");
};

exports.app = (blast, folder) => run(blast, ["app", folder]);
exports.add = (blast, folder) => run(blast, ["project", "add", folder]);
// The same as one would type it, for the person to read first. No shell ever sees it.
const typed = (word) => (/^[\w@%+=:,./-]+$/.test(word) ? word : "'" + word.replace(/'/g, "'\\''") + "'");
exports.adding = (blast, folder) => ["t3", ...whole(blast, ["project", "add", folder])].map(typed).join(" ");
exports.limits = async (blast) => json(await run(blast, ["usage", "limits"]));
