// Made-up threads, projects and limits, for a trial.
const at = (minutes) => new Date(Date.now() - minutes * 60000).toISOString();

exports.projects = [
  { id: "p1", name: "garden", folder: "/Users/someone/code/garden" },
  { id: "p2", name: "recipes", folder: "/Users/someone/code/recipes" },
];

const thread = (n, project, title, state, minutes, more) => ({
  id: "sample-" + n, title, project: project.name, folder: project.folder, projectId: project.id, asks: false, live: state === "Working",
  settled: state === "Settled", updated: at(minutes), state, env: "sample", provider: "codex", model: "gpt-5.5", ...more,
});

exports.threads = () => [
  thread(1, exports.projects[0], "Plan the watering schedule", "Needs input", 4, { asks: true, ask: "question", last: "There are 12 beds and two ways to do this.\n\nI can water by weekday or by soil moisture. Which do you want?" }),
  thread(2, exports.projects[1], "Remove unused photos", "Needs input", 9, { asks: true, ask: "approval", last: "" }),
  thread(3, exports.projects[1], "Add a shopping list", "Working", 1),
  thread(4, exports.projects[0], "Fix the seed importer", "Done", 130),
  thread(5, exports.projects[0], "Rename the beds", "Settled", 4000),
];

exports.shown = () => ({
  thread: { status: "running", providerInstanceId: "codex", model: "gpt-5.5", branch: "watering", worktreePath: null },
  messages: [
    { role: "user", text: "Plan when each bed gets water." },
    { role: "assistant", text: "There are **12 beds** and two ways to do this.\n\nI can water by weekday or by soil moisture. Which do you want?" },
  ],
  error: "", asks: "question",
});

const hours = (n) => new Date(Date.now() + n * 3600000).toISOString();
exports.limits = () => ({
  accounts: [
    { driver: "codex", displayName: "Codex", limits: { checkedAt: at(3), windows: [{ label: "5 hours", remainingPercent: 62, resetsAt: hours(2.2) }, { label: "Weekly", remainingPercent: 81, resetsAt: hours(75) }] } },
    { driver: "claudeAgent", displayName: null, limits: { checkedAt: at(3), windows: [{ label: "Session", remainingPercent: 7.5, resetsAt: hours(0.6) }] } },
  ],
  quotaSources: [], notices: [],
});
