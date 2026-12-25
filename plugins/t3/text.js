// Text from threads, programs and the clipboard, made safe to show and to send, and times in words.

// Characters that nobody sees but an agent reads, and ones that turn round the text beside them.
const HIDDEN = new RegExp(
  "[\\u0000-\\u0008\\u000B-\\u001F\\u007F-\\u009F\\u00AD\\u034F\\u061C\\u115F\\u1160\\u17B4\\u17B5\\u180B-\\u180F" +
    "\\u200B\\u200C\\u200E\\u200F\\u202A-\\u202E\\u2060-\\u206F\\u3164\\uFE00-\\uFE0E\\uFEFF\\uFFA0\\uFFF0-\\uFFFB" +
    "\\u{1BCA0}-\\u{1BCA3}\\u{1D173}-\\u{1D17A}\\u{E0000}-\\u{E0FFF}]", "gu");
const COLORS = new RegExp("\\u001B\\[[0-9;?]*[ -/]*[@-~]", "g");
const HALVES = /[\ud800-\udbff](?![\udc00-\udfff])|(?<![\ud800-\udbff])[\udc00-\udfff]/g;

// What a person would see of `text`, which is also what gets sent.
exports.visible = (text) =>
  String(text ?? "").replace(COLORS, "").replace(/\r\n?|[\u2028\u2029]/g, "\n").replace(HALVES, "\ufffd").replace(HIDDEN, "")
    .replace(/(^|[\u0000-\u007f\u200d])\u200d+/g, "$1"); // a joiner belongs between two emoji, and nowhere else

const size = (point) => (point < 0x80 ? 1 : point < 0x800 ? 2 : point < 0x10000 ? 3 : 4);

// The start of `text` that fits in `most` bytes, with an ellipsis when some is left out.
const clip = (text, most) => {
  if (text.length * 3 <= most) return text;
  let bytes = 0;
  let fits = 0;
  for (let i = 0; i < text.length; ) {
    const point = text.codePointAt(i);
    bytes += size(point);
    if (bytes > most) return text.slice(0, fits).trimEnd() + "\u2026";
    i += point > 0xffff ? 2 : 1;
    if (bytes <= most - 3) fits = i;
  }
  return text;
};
exports.clip = clip;

// `text` on one line.
exports.line = (text, most) => clip(exports.visible(String(text ?? "").slice(0, most * 4)).replace(/\s+/g, " ").trim(), most);

// A code block that nothing inside `text` can end.
exports.block = (text) => {
  let fence = "\u0060\u0060\u0060";
  while (text.includes(fence)) fence += "\u0060";
  return fence + "\n" + text.replace(/\n+$/, "") + "\n" + fence;
};

// `text` with nothing in it that Markdown would read.
exports.plain = (text) => text.replace(/[\\\u0060*_<]|\[|\]/g, "\\$&");

const FAULTS = [
  /\b(error|exception|traceback|panic(ked)?|fatal|failed|failure|segfault|segmentation fault|stack trace|unresolved|unhandled)\b/i,
  /\w(Error|Exception)\b/,
  /\b(cannot|could not|can.t|unable to|no such|not found|not defined|permission denied|refused|timed out)\b/i,
  /\bexit(ed)? (with )?(code|status) [1-9]/i,
  /^\s+at .+:\d+/m,
];
exports.isError = (text) => FAULTS.some((f) => f.test(text.slice(0, 20000)));

const both = (big, one, small, other) => big + " " + one + (small > 0 ? " " + small + " " + other : "");

// A length of time, such as `2 h 5 min`.
const span = (ms) => {
  const minutes = Math.floor(ms / 60000);
  if (minutes < 1) return "under a minute";
  if (minutes < 60) return minutes + " min";
  const hours = Math.floor(minutes / 60);
  return hours < 48 ? both(hours, "h", minutes % 60, "min") : both(Math.floor(hours / 24), "days", hours % 24, "h");
};
exports.span = span;

// How long ago a time was. Only the largest unit counts.
exports.ago = (iso) => {
  const ms = Date.now() - Date.parse(iso);
  if (!(ms >= 60000)) return Number.isNaN(ms) ? "" : "just now";
  const minutes = Math.floor(ms / 60000);
  if (minutes < 60) return minutes + " min ago";
  return minutes < 2880 ? Math.floor(minutes / 60) + " h ago" : Math.floor(minutes / 1440) + " days ago";
};

exports.lastPart = (path) => path.replace(/\/+$/, "").split("/").pop() || path;
exports.atHome = (path) => path.replace(/^\/Users\/[^/]+(?=\/|$)/, "~");
