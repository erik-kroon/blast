// T3 Code in blast: start agents, answer the ones that wait, find their threads, and stay awake until they finish.
//
// t3 lists the threads of one project at a time and cannot list the projects, so the person says which ones blast
// shows. Storage holds only those (`projects`), the models seen (`models`), the environment's id (`env`) and what the
// timer needs (`watch`). Titles and messages are never stored.
const t3 = require("./t3.js");
const sample = require("./sample.js");
const { visible, clip, line, block, plain, span, ago, lastPart, atHome } = require("./text.js");

const PROMPT_MOST = 120000; // T3 Code refuses a longer one
const EXTRA_BYTES = 200000;
const PROJECTS_MOST = 30;
const LAST_WORDS = 6; // each takes a call to t3
const MESSAGE_BYTES = 100000; // of an agent's last message, above the answer to it

// ---- small helpers

// What `call` gives, or null when the person has not allowed it: the command goes on without.
const allowed = async (call) => { try { return await call; } catch (e) { return null; } };

// Two at a time: blast runs three programs at once, and one stays free for what the person does next.
const pool = async (all, work) => {
  const out = [];
  let next = 0;
  const worker = async () => { while (next < all.length) { const i = next++; out[i] = await work(all[i]); } };
  await Promise.all([worker(), worker()]);
  return out;
};

const page = (title, e, more, actions) => ({
  title, replace: true, detail: plain(visible(e.message)) + (e.kind === "late" ? "\n\nIt may have worked all the same. Look in T3 Code before you try again." : "") + (more ? "\n\n" + more : ""), actions,
});

const followed = async (blast) => (await blast.storage.get("projects")) || [];
const inside = (path, folder) => (atHome(path) + "/").startsWith(atHome(folder).replace(/\/+$/, "") + "/");
const holding = (path, projects) => projects.filter((p) => inside(path, p.folder)).sort((a, b) => b.folder.length - a.folder.length)[0];

// Puts a project first in the list, and adds it when `add` says so.
const remember = async (blast, target, id, add) => {
  const all = await followed(blast);
  const at = all.findIndex((p) => (id && p.id === id) || atHome(p.folder) === atHome(target.folder));
  if (at < 0 && !add) return;
  const project = at < 0 ? { id: id || "", folder: target.folder, name: target.name } : { ...all[at], id: id || all[at].id };
  await blast.storage.set("projects", [project, ...all.filter((p, i) => i !== at)].slice(0, PROJECTS_MOST));
};

// ---- start an agent

const FOLDER = "The project's folder";
const WORKTREE = "A new worktree";
const OWN = "The project's own";

const startForm = (s) => ({
  title: s.title, replace: s.again === true, submit: "launch", button: "Start Agent", with: { ...s, again: true },
  form: [
    { id: "task", title: "Task", type: "area", value: s.task, needed: true, hint: "What the agent should do" },
    ...(s.optional ? [{ id: "add", title: "Send the text below too", type: "check", value: s.add === true }] : []),
    ...(s.extra ? [{ id: "extra", title: s.about, type: "area", value: s.extra, hint: "Sent after the task and an empty line" }] : []),
    // What nearly everyone needs comes first, and short titles leave the form short enough to show whole.
    s.places.length
      ? { id: "project", title: "Project", type: "choice", options: s.places.map((p) => ({ value: p.folder, title: p.name, detail: atHome(p.folder) })), value: s.project }
      : { id: "place", title: "Project folder", type: "text", value: s.place, needed: true, hint: "A folder in one of T3 Code's projects" },
    { id: "where", title: "Work in", type: "choice", options: [FOLDER, WORKTREE], value: s.where },
    { id: "model", title: "Model", type: "choice", options: s.models.map((m) => m.label), value: s.model },
    ...(s.places.length ? [{ id: "place", title: "Other folder", type: "text", value: s.place, hint: "Instead of the project above" }] : []),
    { id: "base", title: "New worktree from", type: "text", value: s.base, hint: "The branch that a new worktree starts from" },
    { id: "show", title: "Show this project's threads in blast", type: "check", value: s.show !== false },
  ],
});

const modelName = (m) => clip(m.provider + " / " + m.model, 200);

// `near` holds the folders this is about. The project is the one that holds the first of them that has one.
const prepare = async (input, blast, near, form) => {
  const projects = input.trial ? sample.projects : await followed(blast);
  const seen = (input.trial ? null : await blast.storage.get("models")) || [];
  const { provider, model, base } = blast.preferences;
  const own = provider && model ? [{ provider: provider.trim(), model: model.trim() }] : [];
  const models = [{ label: OWN }, ...own.concat(seen).map((m) => ({ ...m, label: modelName(m) })).filter((m, i, all) => all.findIndex((o) => o.label === m.label) === i)];
  const places = projects.map((p) => ({ ...p }));
  const paths = near.filter(Boolean);
  for (const path of paths) if (!holding(path, places)) places.push({ id: "", folder: path, name: lastPart(path) });
  const first = paths.map((path) => holding(path, projects)).find(Boolean);
  const chosen = first ? places.find((p) => p.folder === first.folder) : places.find((p) => p.folder === paths[0]) || places[0];
  return startForm({
    task: "", extra: "", place: "", where: FOLDER, base: base || "main", places, models, project: chosen ? chosen.folder : "", model: own.length ? models[1].label : OWN, ...form,
  });
};

const extra = (text) => { const seen = visible((text || "").slice(0, EXTRA_BYTES * 2)).trim(); return seen ? block(clip(seen, EXTRA_BYTES)) : ""; };

exports.start = async (input, blast) => {
  const picked = extra(await allowed(blast.selection()));
  return prepare(input, blast, [await allowed(blast.folder())], { title: "Start an Agent", task: visible(input.query), extra: picked, optional: picked !== "", about: "Selected text" });
};

exports.ask = async (input, blast) => {
  const { kind, path, pid, name, text } = input.item || {};
  const front = await allowed(blast.folder());
  const title = "Ask an Agent";
  if (kind === "file") {
    const folder = path.slice(0, path.lastIndexOf("/")) || "/";
    return prepare(input, blast, front && inside(path, front) ? [front] : [folder, front], { title, extra: "The file " + path, about: "The file" });
  }
  if (kind === "process") return prepare(input, blast, [front], { title, extra: "The process " + line(name, 200) + " (process ID " + pid + ") on this Mac", about: "The process" });
  return prepare(input, blast, [front], { title, extra: extra(text), about: kind === "clip" ? "The clipboard item" : "Selected text" });
};

exports.fix = async (input, blast) =>
  prepare(input, blast, [await allowed(blast.folder())], { title: "Fix This", task: "Find out what causes this error, and fix it.", extra: extra(input.item && input.item.text), about: "The error" });

exports.again = (input) => startForm(input.with);

exports.launch = async (input, blast) => {
  const s = { ...input.with, ...input.values };
  const typed = visible(s.place).trim();
  const target = typed ? { folder: typed[0] === "-" ? "./" + typed : typed, name: lastPart(typed) } : s.places.find((p) => p.folder === s.project);
  const task = visible(s.task).trim();
  const more = s.extra && (!s.optional || s.add) ? visible(s.extra).trim() : "";
  const text = more ? task + "\n\n" + more : task;
  const base = s.where === WORKTREE ? visible(s.base).trim() : "";
  const missing = !task ? "Write a task first" : !target ? "Pick a project first" : s.where === WORKTREE && !base ? "Name the branch that the worktree starts from" : "";
  if (missing) return startForm({ ...s, title: missing });
  const change = { title: "Change It", run: "again", with: { ...s, title: "Start an Agent" } };
  if (text.length > PROMPT_MOST) return page("Not started", new Error("T3 Code takes " + PROMPT_MOST + " characters at most, and this is " + text.length + "."), "", [change]);
  if (input.trial) return { done: "Started in " + target.name };
  try {
    const model = s.models.find((m) => m.label === s.model) || {};
    const launched = await t3.launch(blast, target.id || target.folder, text, { base, provider: model.provider, model: model.model });
    await remember(blast, target, launched.projectId, s.show);
  } catch (e) {
    const add = { title: "Open the Folder in T3 Code", run: "openProject", with: target };
    return page("Not started", e, "What you wrote:\n\n" + block(text), e.kind === "gone" ? [change, add] : [change]);
  }
  return { done: "Started in " + target.name };
};

// ---- threads

const order = (t) => (t.asks ? 0 : t.live ? 1 : t.settled ? 3 : 2);

// The threads of all these projects, the ones that wait first, with the last words of those.
const gather = async (blast, projects) => {
  const lists = await pool(projects, async (project) => { try { return { project, threads: await t3.list(blast, project) }; } catch (error) { return { project, error }; } });
  const failed = lists.filter((l) => l.error);
  const worst = failed.find((l) => l.error.kind === "off") || (failed.length === lists.length && failed.find((l) => l.error.kind !== "gone"));
  if (worst) throw worst.error;
  const seen = new Set();
  const threads = lists.flatMap((l) => l.threads || []).filter((t) => !seen.has(t.id) && seen.add(t.id));
  threads.sort((a, b) => order(a) - order(b) || (a.updated < b.updated ? 1 : a.updated > b.updated ? -1 : 0));
  const kept = await blast.storage.get("env");
  const env = (threads.find((t) => t.env) || { env: kept || "" }).env;
  if (env && env !== kept) await blast.storage.set("env", env);
  for (const t of threads) t.env = t.env || env;
  await pool(threads.filter((t) => t.asks).slice(0, LAST_WORDS), async (t) => {
    const now = await allowed(t3.show(blast, t.id, 3));
    if (!now) return;
    t.ask = now.asks;
    t.last = lastMessage(now.messages);
    if (!now.asks) Object.assign(t, { asks: false, live: true, state: "Working" });
  });
  return { threads, failed };
};

const lastMessage = (messages) => {
  const text = (messages.filter((m) => m.role === "assistant" && m.text.trim()).pop() || { text: "" }).text.trim();
  const start = clip(text, MESSAGE_BYTES);
  return start === text ? text : start + "\n\n[The message goes on. Read the rest in T3 Code.]";
};

const goesThere = (t, blast) => blast.preferences.opens !== "Opens its project" && t.env !== "";
const opens = (t, blast) => goesThere(t, blast)
  ? { title: "Open in T3 Code", open: blast.preferences.scheme + "://threads/" + t.env + "/" + encodeURIComponent(t.id) }
  : { title: "Open Its Project in T3 Code", run: "openProject", with: { folder: t.folder, name: t.project } };

const actions = (t, blast) => {
  const { id, title, project, folder, env, asks, ask, last, live } = t;
  const card = { id, title, project, folder, env, asks, ask, live };
  const talk = last ? { ...card, last } : card; // a copy for every row would make a long list slow
  const read = { title: "Read the Last Messages", run: "show", with: card };
  if (asks && (ask === "approval" || ask === "questions")) return [opens(t, blast), read];
  if (asks) return [{ title: "Answer", run: "message", with: talk }, read, opens(t, blast)];
  return [opens(t, blast), read, { title: "Send a Message", run: "message", with: talk }, ...(t.settled || live ? [] : [{ title: "Settle", run: "settle", with: card }])];
};

const waitsFor = (t) =>
  t.ask === "approval" ? "Wants your approval: give it in T3 Code" : t.ask === "questions" ? "Has several questions: answer them in T3 Code" : t.last ? "Last said: " + line(t.last, 440) : "Waits for your answer";

const row = (t, blast, side) => ({
  title: t.title, side, words: clip([t.project, t.provider, t.model, "agent thread t3"].join(" "), 500),
  detail: clip(t.project + (t.asks ? " \u00b7 " + waitsFor(t) : "") + (goesThere(t, blast) ? "" : " \u00b7 Opens its project, not the thread"), 490),
  actions: actions(t, blast),
});

const CHOOSE = { title: "Choose the projects that blast shows", detail: "The t3 command cannot list them", actions: [{ title: "Show a Project", run: "follow" }] };

exports.threads = async (input, blast) => {
  const projects = input.trial ? sample.projects : await followed(blast);
  const front = input.trial ? null : await allowed(blast.folder());
  const all = front && !holding(front, projects) ? [...projects, { id: "", folder: front, name: lastPart(front) }] : projects;
  let got;
  try {
    got = input.trial ? { threads: sample.threads(), failed: [] } : await gather(blast, all);
  } catch (e) {
    return page("Threads", e, "", [{ title: "Try Again", run: "threads" }]);
  }
  const troubles = got.failed.filter((f) => projects.includes(f.project)).map(({ project, error }) => ({
    title: project.name + (error.kind === "gone" ? " is no longer a project in T3 Code" : ": the threads could not be read"), detail: line(error.message, 480),
    actions: [error.kind === "gone" ? { title: "Stop Showing It", run: "forget", with: project } : { title: "Try Again", run: "threads" }],
  }));
  const first = [...(projects.length ? [] : [CHOOSE]), ...troubles];
  const shown = got.threads.slice(0, 1000 - first.length);
  return {
    title: shown.length < got.threads.length ? "Threads, the first " + shown.length + " of " + got.threads.length : "Threads", empty: "No threads yet",
    list: [...first, ...shown.map((t) => row(t, blast, t.updated && !t.asks && !t.live ? t.state + " \u00b7 " + ago(t.updated) : t.state))],
  };
};

// Rows for the main search. T3 Code not running means that nothing can wait there.
exports.rows = async (input, blast) => {
  let threads;
  if (input.trial) threads = sample.threads();
  else {
    const projects = await followed(blast);
    if (!projects.length) return { rows: [] };
    try { threads = (await gather(blast, projects)).threads; } catch (e) { if (e.kind === "off") return { rows: [] }; throw e; }
    await learn(blast, threads);
  }
  return { rows: threads.slice(0, 200).map((t) => ({ id: t.id, waiting: t.asks, ...row(t, blast, t.state) })) };
};

// Keeps the models in use for the form, and the ids of projects that were added by folder.
const learn = async (blast, threads) => {
  const models = [];
  for (const { provider, model } of threads) if (provider && model && models.length < 12 && !models.some((m) => m.provider === provider && m.model === model)) models.push({ provider, model });
  if (models.length && JSON.stringify(models) !== JSON.stringify(await blast.storage.get("models"))) await blast.storage.set("models", models);
  const projects = await followed(blast);
  if (projects.every((p) => p.id)) return;
  const id = (p) => p.id || (threads.find((t) => t.folder === p.folder && t.projectId) || { projectId: "" }).projectId;
  const known = projects.map((p) => ({ ...p, id: id(p) }));
  if (known.some((p, i) => p.id !== projects[i].id)) await blast.storage.set("projects", known.filter((p, i) => !p.id || known.findIndex((o) => o.id === p.id) === i));
};

const WHO = { user: "You", assistant: "Agent", system: "T3 Code" };

exports.show = async (input, blast) => {
  const card = input.trial ? sample.threads()[0] : input.with;
  let now;
  try { now = input.trial ? sample.shown() : await t3.show(blast, card.id, 6); } catch (e) { return page(card.title, e, "", [{ title: "Try Again", run: "show", with: card }, opens(card, blast)]); }
  const t = { ...card, asks: now.asks !== "", ask: now.asks, last: lastMessage(now.messages) };
  // An image in a message would be fetched from wherever it says.
  const said = now.messages.map((m) => "**" + (WHO[m.role] || "T3 Code") + "**\n\n" + clip(m.text, 40000).replace(/!\[/g, "["));
  const notes = [t.asks ? "**" + waitsFor({ ask: t.ask }) + ".** The t3 command does not give the question itself. This is what was said last." : "", now.error ? "**Stopped by an error:** " + plain(clip(now.error, 4000)) : ""];
  const { status, providerInstanceId, model, branch, worktreePath } = now.thread;
  const facts = [["Project", card.project], ["State", t.asks ? "Needs input" : t3.state(status)], ["Model", line(providerInstanceId, 100) + " / " + line(model, 100)], ["Branch", line(branch, 400)], ["Worktree", line(worktreePath, 400)]];
  return {
    title: card.title, detail: notes.filter(Boolean).concat(said).join("\n\n---\n\n") || "No messages yet.",
    facts: facts.filter((f) => f[1]).map(([title, value]) => ({ title, value })), actions: actions(t, blast).filter((a) => a.run !== "show"),
  };
};

exports.message = (input) => {
  const card = input.with || sample.threads()[0];
  const hint = card.live ? "The agent reads it when its turn is over" : "";
  return {
    text: card.last ? "The agent's last message:\n\n" + card.last : "",
    title: clip((card.asks ? "Answer: " : "Message to: ") + card.title, 490), replace: card.text !== undefined, submit: "deliver", button: card.asks ? "Send Answer" : "Send Message", with: card,
    form: [{ id: "text", title: card.asks ? "Your answer" : "Your message", type: "area", value: card.text || "", hint, needed: true }],
  };
};

exports.deliver = async (input, blast) => {
  const card = input.with || sample.threads()[0];
  const text = visible(input.values.text).trim();
  if (input.trial) return { done: card.asks ? "Answered" : "Sent" };
  if (!text) return exports.message({ with: { ...card, text } });
  try {
    const { delivery } = await t3.send(blast, card.id, text);
    if (delivery === "answered") return { done: "Answered" };
    if (delivery === "queued") return { done: card.asks ? "Queued: the thread still waits for something else" : "Sent. The agent reads it when its turn is over" };
    return { done: card.asks ? "The question was gone, so this went as a new message" : "Sent" };
  } catch (e) {
    return page("Not sent", e, "What you wrote:\n\n" + block(text), [{ title: "Try Again", run: "message", with: { ...card, text } }, opens(card, blast)]);
  }
};

exports.settle = async (input, blast) => {
  if (input.trial) return { done: "Settled" };
  try { await t3.settle(blast, input.with.id); } catch (e) { return page("Not settled", e, "", [opens(input.with, blast)]); }
  return { done: "Settled" };
};

exports.openProject = async (input, blast) => {
  if (input.trial) return { done: "Opened in T3 Code" };
  try { await t3.app(blast, input.with.folder); } catch (e) { return page("Not opened", e, "", [{ title: "Try Again", run: "openProject", with: input.with }]); }
  return { done: "Opened " + input.with.name + " in T3 Code" };
};

// ---- projects

exports.projects = async (input, blast) => {
  const projects = input.trial ? sample.projects : await followed(blast);
  return {
    title: "Projects that blast shows",
    list: [
      ...projects.map((p) => ({
        title: p.name, detail: atHome(p.folder),
        actions: [{ title: "Start an Agent", run: "begin", with: p }, { title: "Open in T3 Code", run: "openProject", with: p }, { title: "Stop Showing It", run: "forget", with: p }],
      })),
      { ...CHOOSE, title: projects.length ? "Show another project" : CHOOSE.title },
    ],
  };
};

exports.begin = (input, blast) => prepare(input, blast, [(input.with || sample.projects[0]).folder], { title: "Start an Agent" });

exports.follow = async (input, blast) => {
  const kept = input.with || {};
  const front = kept.folder || (await allowed(blast.folder())) || "";
  return {
    title: "Show a Project", replace: kept.folder !== undefined, submit: "keep", button: "Show Project",
    form: [
      { id: "folder", title: "Its folder, as in T3 Code", type: "text", value: front, needed: true, hint: "Such as ~/code/garden" },
      { id: "name", title: "Its name in blast", type: "text", value: kept.name || "", hint: "Empty: the folder's name" },
    ],
  };
};

exports.keep = async (input, blast) => {
  const folder = visible(input.values.folder).trim().replace(/(.)\/+$/, "$1");
  const name = line(input.values.name, 200) || lastPart(folder);
  if (input.trial) return { done: "blast shows the threads of " + name };
  try {
    const threads = await t3.list(blast, { folder: folder[0] === "-" ? "./" + folder : folder, name });
    await remember(blast, { folder, name }, (threads[0] || {}).projectId, true);
  } catch (e) {
    return page("Not added", e, "", [{ title: "Change It", run: "follow", with: { folder, name } }, ...(e.kind === "gone" ? [{ title: "Open the Folder in T3 Code", run: "openProject", with: { folder, name } }] : [])]);
  }
  return { done: "blast shows the threads of " + name };
};

exports.forget = async (input, blast) => {
  if (!input.trial) await blast.storage.set("projects", (await followed(blast)).filter((p) => p.folder !== input.with.folder));
  return { ...(await exports.projects(input, blast)), replace: true };
};

// ---- usage limits

const left = (percent) => (percent > 0 && percent < 1 ? "Under 1% left" : Math.floor(percent) + "% left");

exports.limits = async (input, blast) => {
  let got;
  try { got = input.trial ? sample.limits() : await t3.limits(blast); } catch (e) { return page("Usage Limits", e, "", [{ title: "Try Again", run: "limits" }]); }
  const accounts = [
    ...(got.accounts || []).map((a) => ({ name: a.displayName || (a.driver === "claudeAgent" ? "Claude" : String(a.driver).replace(/^./, (c) => c.toUpperCase())), who: a.email || a.sourceLabel || a.plan, at: a.limits.checkedAt, windows: a.limits.windows, resets: (a.limits.resetCredits || {}).availableCount })),
    ...(got.quotaSources || []).flatMap((s) => (s.accounts || []).map((a) => ({ name: a.label, who: s.label, at: s.checkedAt, windows: a.windows }))),
  ];
  const twice = (a) => accounts.filter((o) => o.name === a.name).length > 1;
  const window = (a, w) => {
    const until = Date.parse(w.resetsAt || "") - Date.now();
    const reset = Number.isNaN(until) ? "No reset time given" : until > 0 ? "Resets in " + span(until) : "Has reset since it was checked";
    return {
      title: line(a.name + ": " + w.label, 400), side: left(w.remainingPercent),
      detail: line([twice(a) ? a.who : "", reset, "checked " + ago(a.at), a.resets > 0 ? a.resets + " extra resets to use" : ""].filter(Boolean).join(" \u00b7 "), 480),
    };
  };
  return {
    title: "Usage Limits", empty: "No provider reports a limit",
    list: [...accounts.flatMap((a) => (a.windows || []).map((w) => window(a, w))), ...(got.notices || []).map((n) => ({ title: line(n, 480) }))],
  };
};

// ---- stay awake

const TICK = 15; // seconds, so that the end is noticed within a minute even after one failed call

// The first of these projects where an agent works. One is enough to know, so they are asked one by one.
const working = async (blast, projects) => {
  let failed;
  for (const project of projects) {
    try { if ((await t3.list(blast, project)).some((t) => t.live)) return project; } catch (e) {
      if (e.kind === "off") throw e;
      if (e.kind !== "gone") failed = e;
    }
  }
  if (failed) throw failed;
  return null;
};

exports.awake = async (input, blast) => {
  const done = { done: "This Mac stays awake until the agents finish" };
  if (input.trial) return done;
  const projects = await followed(blast);
  if (!projects.length) return { title: "Stay Awake", list: [CHOOSE] };
  try {
    const busy = await working(blast, projects);
    if (!busy) return { done: "No agent is working in the projects that blast shows" };
    await blast.storage.set("watch", { busy: busy.folder, failed: false });
    await blast.turnOn({ title: "Awake until the agents finish", run: "watch", every: TICK, awake: true });
  } catch (e) {
    return page("Not staying awake", e, "", [{ title: "Try Again", run: "awake" }]);
  }
  return done;
};

// Runs on the timer. An error ends it, and blast shows why.
exports.watch = async (input, blast) => {
  const was = (await blast.storage.get("watch")) || {};
  const projects = (await followed(blast)).sort((a, b) => (b.folder === was.busy) - (a.folder === was.busy));
  try {
    const busy = await working(blast, projects);
    if (!busy) await blast.turnOff();
    else if (busy.folder !== was.busy || was.failed) await blast.storage.set("watch", { busy: busy.folder, failed: false });
  } catch (e) {
    if (e.kind === "off") throw new Error("T3 Code has quit");
    if (was.failed) throw e;
    await blast.storage.set("watch", { ...was, failed: true });
  }
};

exports.sleep = async (input, blast) => {
  if (!input.trial) await blast.turnOff();
  return { done: "This Mac sleeps as usual again" };
};
