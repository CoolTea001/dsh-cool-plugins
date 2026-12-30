import { closeSync, existsSync, fstatSync, mkdirSync, openSync, readSync, readlinkSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { homedir, hostname, userInfo } from "node:os";
import { basename, join } from "node:path";
import { createHash } from "node:crypto";
// src/host/activity.ts
/**
* Per-console command activity.
*
* The shell reports accepted commands and prompt returns as private OSC
* markers. This module removes those markers from the PTY byte stream, keeps
* the last command per console, and fans the current activity out to every
* open sidebar. A command is displayed without a prompt, in one line; it is
* never inferred from terminal output or from individual keystrokes.
*/
/** Where the terminal plugin keeps state that belongs to it rather than a workspace. */
const STATE_DIR = join(homedir(), ".dsh", "cool-terminal");
/** One shell history file per console, named after its console id. */
const HISTORY_DIR = join(STATE_DIR, "history");
/** One last-command record per console. */
const ACTIVITY_DIR = join(STATE_DIR, "activity");
/** Bound the displayable command text without affecting the shell's own history. */
const MAX_COMMAND_LENGTH = 32768;
/** Read only the tail of a legacy history file when seeding an old console. */
const HISTORY_TAIL_BYTES = 65536;
/** SSE keepalive cadence for the shared activity stream. */
const KEEPALIVE_MS$1 = 2e4;
/** The private OSC introducer emitted by the zsh and bash integration. */
const MARKER_PREFIX = Buffer.from("\x1B]1337;DSHCT;", "ascii");
/** Bound a partial marker so malformed output cannot grow the pending buffer forever. */
const MAX_PENDING_MARKER_BYTES = 1048576;
const BEL = 7;
const ESC = 27;
const ST_FINAL = 92;
/** A filesystem-safe, collision-free stem for one console id. */
function historyStem(consoleId) {
	return `${consoleId.replace(/[^A-Za-z0-9._-]+/g, "_").slice(0, 48)}-${createHash("sha1").update(consoleId).digest("hex").slice(0, 10)}`;
}
/** The shell history file shared with a console's shell process. */
function historyFilePath(consoleId) {
	return join(HISTORY_DIR, `${historyStem(consoleId)}.history`);
}
/** The sidecar holding only what a sidebar preview needs to remember. */
function activityFilePath(consoleId) {
	return join(ACTIVITY_DIR, `${historyStem(consoleId)}.json`);
}
/** Trim a command sentinel without touching meaningful inner whitespace. */
function cleanCommand(command) {
	if (typeof command !== "string" || command.trim() === "") return void 0;
	return command.length > MAX_COMMAND_LENGTH ? command.slice(0, MAX_COMMAND_LENGTH) : command;
}
function readPersistedCommand(consoleId) {
	try {
		const raw = JSON.parse(readTextFile(activityFilePath(consoleId)));
		if (raw === null || typeof raw !== "object" || Array.isArray(raw)) return void 0;
		return cleanCommand(raw.lastCommand);
	} catch {
		return;
	}
}
function readTextFile(path) {
	const fd = openSync(path, "r");
	try {
		const size = fstatSync(fd).size;
		const buffer = Buffer.alloc(size);
		readSync(fd, buffer, 0, size, 0);
		return buffer.toString("utf8");
	} finally {
		closeSync(fd);
	}
}
function writePersistedCommand(consoleId, command) {
	try {
		mkdirSync(ACTIVITY_DIR, { recursive: true });
		writeFileSync(activityFilePath(consoleId), JSON.stringify({ lastCommand: command }), {
			encoding: "utf8",
			mode: 384
		});
	} catch {}
}
/**
* Read the latest command from a console's legacy shell history.
*
* New commands arrive through the shell markers, so this is only the seed for
* consoles opened before activity tracking existed. zsh's extended format
* prefixes each entry with `: timestamp:elapsed;`; bash stores one entry per
* line and may prefix it with a timestamp comment.
*/
function readLastHistoryCommand(consoleId) {
	const path = historyFilePath(consoleId);
	let fd;
	try {
		fd = openSync(path, "r");
		const size = fstatSync(fd).size;
		if (size <= 0) return void 0;
		const length = Math.min(size, HISTORY_TAIL_BYTES);
		const buffer = Buffer.alloc(length);
		readSync(fd, buffer, 0, length, size - length);
		const lines = buffer.toString("utf8").replace(/\r/g, "").split("\n");
		while (lines.length > 0 && lines[lines.length - 1].trim() === "") lines.pop();
		let zshStart = -1;
		for (let i = lines.length - 1; i >= 0; i -= 1) if (/^: \d+:\d+;/.test(lines[i])) {
			zshStart = i;
			break;
		}
		if (zshStart >= 0) return cleanCommand([lines[zshStart].replace(/^: \d+:\d+;/, ""), ...lines.slice(zshStart + 1)].join("\n"));
		let index = lines.length - 1;
		while (index >= 0 && /^#\d+$/.test(lines[index].trim())) index -= 1;
		return index < 0 ? void 0 : cleanCommand(lines[index]);
	} catch {
		return;
	} finally {
		if (fd !== void 0) try {
			closeSync(fd);
		} catch {}
	}
}
/** Decode the payload after the private OSC prefix. */
function decodeMarker(body) {
	if (body === "idle") return { type: "idle" };
	if (body === "run") return { type: "run" };
	if (!body.startsWith("run;")) return void 0;
	const encoded = body.slice(4);
	if (encoded === "" || !/^[A-Za-z0-9+/]*={0,2}$/.test(encoded)) return { type: "run" };
	try {
		const command = Buffer.from(encoded, "base64").toString("utf8");
		return cleanCommand(command) === void 0 ? { type: "run" } : {
			type: "run",
			command
		};
	} catch {
		return { type: "run" };
	}
}
/**
* Split private activity markers out of a PTY byte stream.
*
* Chunks arrive at arbitrary byte boundaries, so a partial introducer or
* partial marker is carried into the next call. Everything outside a marker
* is returned byte-for-byte in `output`, in order.
*/
var ActivityOutputParser = class {
	pending = Buffer.alloc(0);
	push(chunk) {
		const parts = [];
		const markers = [];
		let input = this.pending.length === 0 ? chunk : Buffer.concat([this.pending, chunk]);
		this.pending = Buffer.alloc(0);
		while (input.length > 0) {
			const start = input.indexOf(MARKER_PREFIX);
			if (start < 0) {
				const keep = suffixOverlap(input, MARKER_PREFIX);
				const end = input.length - keep;
				if (end > 0) parts.push(Buffer.from(input.subarray(0, end)));
				if (keep > 0) this.pending = Buffer.from(input.subarray(end));
				input = Buffer.alloc(0);
				break;
			}
			if (start > 0) parts.push(Buffer.from(input.subarray(0, start)));
			const rest = input.subarray(start + MARKER_PREFIX.length);
			let end = -1;
			let terminatorLength = 0;
			for (let i = 0; i < rest.length; i += 1) {
				if (rest[i] === BEL) {
					end = i;
					terminatorLength = 1;
					break;
				}
				if (rest[i] === ESC && rest[i + 1] === ST_FINAL) {
					end = i;
					terminatorLength = 2;
					break;
				}
			}
			if (end < 0) {
				const held = Buffer.from(input.subarray(start));
				if (held.length > MAX_PENDING_MARKER_BYTES) parts.push(held);
				else this.pending = held;
				input = Buffer.alloc(0);
				break;
			}
			const marker = decodeMarker(rest.subarray(0, end).toString("utf8"));
			if (marker !== void 0) markers.push(marker);
			input = Buffer.from(rest.subarray(end + terminatorLength));
		}
		return {
			output: parts.length === 0 ? Buffer.alloc(0) : Buffer.concat(parts),
			markers
		};
	}
};
/** Longest suffix of `buffer` that is a prefix of `pattern`. */
function suffixOverlap(buffer, pattern) {
	const limit = Math.min(buffer.length, pattern.length - 1);
	for (let length = limit; length > 0; length -= 1) if (buffer.subarray(buffer.length - length).equals(pattern.subarray(0, length))) return length;
	return 0;
}
/** Write one named SSE event. */
function writeEvent(res, event, data) {
	if (res.writableEnded) return;
	try {
		res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
	} catch {}
}
/** One shared activity tracker for every live console and sidebar. */
var ActivityTracker = class {
	lastCommands = /* @__PURE__ */ new Map();
	running = /* @__PURE__ */ new Map();
	known = /* @__PURE__ */ new Set();
	streams = /* @__PURE__ */ new Set();
	keepalive;
	/** Whether a console's phase or preview differs from what was last sent. */
	snapshotFor(consoleId) {
		const running = this.running.get(consoleId);
		if (running !== void 0) return running.command === void 0 ? { phase: "running" } : {
			phase: "running",
			command: running.command
		};
		const last = this.lastCommands.get(consoleId);
		return last === void 0 ? { phase: "never" } : {
			phase: "idle",
			command: last
		};
	}
	/** Seed old histories lazily and return the requested consoles' states. */
	seed(consoleIds) {
		const activities = {};
		for (const consoleId of consoleIds) {
			if (typeof consoleId !== "string" || consoleId === "") continue;
			this.known.add(consoleId);
			if (!this.lastCommands.has(consoleId)) {
				const seeded = readPersistedCommand(consoleId) ?? readLastHistoryCommand(consoleId);
				if (seeded !== void 0) {
					this.lastCommands.set(consoleId, seeded);
					writePersistedCommand(consoleId, seeded);
				}
			}
			activities[consoleId] = this.snapshotFor(consoleId);
		}
		return activities;
	}
	/** A command started in one live session. */
	setRunning(consoleId, sessionId, command) {
		if (consoleId === "" || sessionId === "") return;
		const before = JSON.stringify(this.snapshotFor(consoleId));
		this.known.add(consoleId);
		const clean = cleanCommand(command);
		if (clean !== void 0) this.remember(consoleId, clean);
		this.running.set(consoleId, clean === void 0 ? { sessionId } : {
			sessionId,
			command: clean
		});
		this.publishIfChanged(consoleId, before);
	}
	/** The shell returned to its prompt in one live session. */
	setIdle(consoleId, sessionId) {
		if (consoleId === "") return;
		const before = JSON.stringify(this.snapshotFor(consoleId));
		if (this.running.get(consoleId)?.sessionId === sessionId) this.running.delete(consoleId);
		this.publishIfChanged(consoleId, before);
	}
	/** A history-derived command, used for shells without a preexec marker. */
	setLastCommand(consoleId, command) {
		if (consoleId === "") return;
		const before = JSON.stringify(this.snapshotFor(consoleId));
		this.known.add(consoleId);
		this.remember(consoleId, command);
		this.publishIfChanged(consoleId, before);
	}
	/** A live shell ended; its command is no longer running. */
	sessionEnded(consoleId, sessionId) {
		if (consoleId === "") return;
		const before = JSON.stringify(this.snapshotFor(consoleId));
		if (this.running.get(consoleId)?.sessionId === sessionId) this.running.delete(consoleId);
		this.publishIfChanged(consoleId, before);
	}
	/** Attach a sidebar's SSE stream and give it the current snapshot. */
	attachStream(res) {
		res.writeHead(200, {
			"content-type": "text/event-stream; charset=utf-8",
			"cache-control": "no-store, no-cache, must-revalidate",
			connection: "keep-alive",
			"x-accel-buffering": "no"
		});
		res.flushHeaders?.();
		res.write("retry: 1000\n\n");
		this.streams.add(res);
		this.ensureKeepalive();
		const activities = {};
		for (const consoleId of this.known) activities[consoleId] = this.snapshotFor(consoleId);
		writeEvent(res, "snapshot", { activities });
		const detach = () => {
			this.streams.delete(res);
			if (this.streams.size === 0) this.stopKeepalive();
		};
		res.on("close", detach);
		res.on("error", detach);
	}
	/** Close every sidebar stream and release the keepalive timer. */
	dispose() {
		this.stopKeepalive();
		for (const stream of this.streams) try {
			stream.end();
		} catch {}
		this.streams.clear();
	}
	remember(consoleId, command) {
		const clean = cleanCommand(command);
		if (clean === void 0 || this.lastCommands.get(consoleId) === clean) return false;
		this.lastCommands.set(consoleId, clean);
		writePersistedCommand(consoleId, clean);
		return true;
	}
	publishIfChanged(consoleId, before) {
		const activity = this.snapshotFor(consoleId);
		if (JSON.stringify(activity) === before) return;
		const payload = {
			consoleId,
			activity
		};
		for (const stream of this.streams) try {
			writeEvent(stream, "activity", payload);
		} catch {}
	}
	ensureKeepalive() {
		if (this.keepalive !== void 0) return;
		this.keepalive = setInterval(() => {
			for (const stream of this.streams) try {
				if (!stream.writableEnded) stream.write(":\n\n");
			} catch {}
		}, KEEPALIVE_MS$1);
		this.keepalive.unref?.();
	}
	stopKeepalive() {
		if (this.keepalive === void 0) return;
		clearInterval(this.keepalive);
		this.keepalive = void 0;
	}
};
// src/host/startup.ts
/** Input and timing for a command injected into a freshly spawned shell. */
/** Upper bound on a console's startup command, in UTF-16 code units. */
const MAX_STARTUP_CHARS = 4096;
/** Quiet period before typing when the line editor never announces itself. */
const STARTUP_SETTLE_MS = 800;
/** A short prompt-printing grace after the line editor's ready marker. */
const STARTUP_READY_SETTLE_MS = 120;
/** Fallback for a shell that prints nothing before waiting for input. */
const STARTUP_DEADLINE_MS = 5e3;
/** Bracketed-paste-on, printed when zsh's zle or bash's readline starts. */
const STARTUP_READY_MARKER = Buffer.from("\x1B[?2004h");
/** Normalize a persisted command and cap the input one request may queue. */
function normalizeStartupCommand(value) {
	if (typeof value !== "string") return "";
	return value.replace(/\r\n?/g, "\n").trim().slice(0, MAX_STARTUP_CHARS);
}
/**
* Wait for shell readiness, inject once, and release every owned resource.
*
* Writing immediately after spawn races shell startup: zsh and bash install
* their line editors only after their startup files run, and earlier input may
* be echoed above the prompt or flushed. Their bracketed-paste marker allows a
* short grace; other shells use a longer output silence. A deadline covers a
* shell that emits nothing. Both timers are unref'd.
*/
var StartupCommand = class {
	output;
	command;
	write;
	quiet;
	deadline;
	listener;
	finished = false;
	ready = false;
	/** A short suffix lets a marker split across output chunks still match. */
	tail = Buffer.alloc(0);
	constructor(output, command, write) {
		this.output = output;
		this.command = command;
		this.write = write;
	}
	/** Begin waiting; the caller invokes `cancel` when the shell ends. */
	start() {
		this.listener = (chunk) => {
			if (this.finished) return;
			const bytes = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
			const joined = Buffer.concat([this.tail, bytes]);
			if (!this.ready && joined.includes(STARTUP_READY_MARKER)) this.ready = true;
			this.tail = joined.subarray(Math.max(0, joined.length - 16));
			this.settle(this.ready ? STARTUP_READY_SETTLE_MS : STARTUP_SETTLE_MS);
		};
		this.output?.on("data", this.listener);
		this.deadline = setTimeout(() => this.fire(), STARTUP_DEADLINE_MS);
		this.deadline.unref?.();
	}
	/** Stop waiting without injecting, e.g. when the shell exits or is deleted. */
	cancel() {
		this.finish();
	}
	settle(delay) {
		if (this.quiet !== void 0) clearTimeout(this.quiet);
		this.quiet = setTimeout(() => this.fire(), delay);
		this.quiet.unref?.();
	}
	fire() {
		if (this.finished) return;
		this.finish();
		this.write(this.command);
	}
	finish() {
		if (this.finished) return;
		this.finished = true;
		if (this.quiet !== void 0) clearTimeout(this.quiet);
		if (this.deadline !== void 0) clearTimeout(this.deadline);
		this.quiet = void 0;
		this.deadline = void 0;
		if (this.listener !== void 0) this.output?.removeListener?.("data", this.listener);
		this.listener = void 0;
		this.tail = Buffer.alloc(0);
	}
};
// src/host/index.ts
/**
* Host entry for dsh-cool-terminal.
*
* The browser half owns the terminal UI. Every keystroke and every byte of
* output crosses back to this half over same-origin HTTP routes, because an
* out-of-tree bundle cannot generate a `ctx.remote` namespace and its Client
* half never sees the Host Cordis context.
*
* The terminal itself is a real PTY obtained from the `subprocess` seam
* (`spawnTerminal`): this half only owns the registry, the bounded replay
* buffer, and the SSE fan-out. The browser measures its viewport before asking
* for a terminal, so a fresh shell starts at the size the user sees; a shell
* handed back to a reconnecting page is resized to the browser's current
* measurement, which also corrects a console that autostarted before the page
* could measure it.
*/
const name = "dsh-cool-terminal";
/** The web carrier is a hard dependency: without it there is no route to serve. */
const inject = ["webServer"];
/** Route table, kept in one place so both halves cannot drift. */
const ROUTES = {
	context: "/dsh-cool-terminal/api/context",
	open: "/dsh-cool-terminal/api/open",
	stream: "/dsh-cool-terminal/api/stream",
	input: "/dsh-cool-terminal/api/input",
	resize: "/dsh-cool-terminal/api/resize",
	signal: "/dsh-cool-terminal/api/signal",
	close: "/dsh-cool-terminal/api/close",
	activity: "/dsh-cool-terminal/api/activity",
	activityStream: "/dsh-cool-terminal/api/activity/stream"
};
/** Signals the subprocess terminal primitive accepts for the foreground group. */
const TERMINAL_SIGNALS = /* @__PURE__ */ new Set([
	"SIGINT",
	"SIGTERM",
	"SIGKILL",
	"SIGTSTP",
	"SIGHUP"
]);
/** Terminal geometry bounds; the browser's measurement is clamped into them. */
const MIN_COLS = 20;
const MAX_COLS = 400;
const MIN_ROWS = 5;
const MAX_ROWS = 200;
const DEFAULT_COLS = 80;
const DEFAULT_ROWS = 24;
/** Replay kept per console so a reload rejoins the same shell with context. */
const MAX_REPLAY_BYTES = 262144;
/** Terminal cleanup grace before SIGKILL when a session is closed. */
const GRACE_MS = 3e3;
/** SSE comment cadence; keeps intermediaries from closing an idle stream. */
const KEEPALIVE_MS = 2e4;
/** How long a finished console's record stays answerable before it is dropped. */
const EXITED_TTL_MS = 3e5;
/**
* How long a foreground watch keeps checking after a submitted line.
*
* A watch may only stop early once it has seen a command and then the shell
* again; this is the floor for the other outcome, a command that started and
* finished between two checks — and it is also what covers a shell whose
* `preexec` hooks run for a while before the command is forked, which would
* otherwise look idle immediately after Enter.
*/
const WATCH_MIN_MS = 2e3;
/**
* Backoff between foreground checks, milliseconds; the last entry repeats.
*
* The first checks are close together because the interesting transition (a
* program taking the terminal, or the prompt coming back) happens right after
* a line is submitted; the later ones only have to notice the prompt returning
* after a long build, where a second or two of delay costs nothing.
*/
const WATCH_BACKOFF_MS = [
	150,
	300,
	500,
	800,
	1200,
	2e3
];
/**
* How long one foreground probe may take before it counts as unreadable.
*
* Each probe drives the next one, so a provider call that never settles would
* strand the watch — and with it a browser whose gate is shut and has nothing
* left to reopen it. A timeout is just another unreadable answer, which is
* already the case every caller treats as "no verdict, change nothing".
*/
const WATCH_PROBE_TIMEOUT_MS = 1e3;
/** Generated zsh startup directory that gives zsh a per-console `HISTFILE`. */
const ZSH_SHIM_DIR = join(STATE_DIR, "zdotdir");
/** Startup files the zsh shim mirrors so the user's own configuration still runs. */
const ZSH_SHIM_LINKS = [
	".zshenv",
	".zprofile",
	".zlogin",
	".zlogout"
];
/** Fallback history sizes for a shell whose own startup files set none. */
const DEFAULT_HISTSIZE = 1e4;
/** Real terminfo entries to prefer over the forced `dumb`, best first. */
const TERMINFO_CANDIDATES = ["xterm-256color", "xterm"];
/** bash appends the pending line to `HISTFILE` on demand; see {@link historyEnv}. */
const BASH_HISTORY_FLUSH = "history -a";
/**
* A marker printed after bash has flushed history and is about to show its
* prompt. The Host removes it from the byte stream before forwarding output.
*/
const BASH_ACTIVITY_MARK = "printf '\\033]1337;DSHCT;idle\\a'";
/**
* The same prompt marker for Windows cmd.exe, written in PROMPT's `$E` syntax.
*
* cmd has no prompt hook, but it expands PROMPT on every prompt; appending
* this after the visible prompt therefore reports the return of the shell
* without changing what the user sees. The ST terminator avoids relying on a
* control character cmd cannot spell directly.
*/
const CMD_ACTIVITY_MARK = "$E]1337;DSHCT;idle$E\\";
/**
* Install the activity marker around PowerShell's own prompt function.
*
* PowerShell reads its prompt from a function, not an environment variable,
* so the wrapper is supplied as an encoded startup command after the user's
* profile has loaded. Capturing and returning the original prompt preserves
* its text, colours, and side effects; the marker is emitted even when that
* prompt throws. `-EncodedCommand` keeps the script out of the shell's
* command-line quoting rules.
*/
const PWSH_ACTIVITY_SETUP = [
	"$global:__dsh_ct_prompt = $function:prompt",
	"function global:prompt {",
	"  try { $__dsh_ct_rendered = & $global:__dsh_ct_prompt }",
	"  finally { [Console]::Write([char]27 + ']1337;DSHCT;idle' + [char]7) }",
	"  $__dsh_ct_rendered",
	"}"
].join("\n");
const PWSH_ACTIVITY_SETUP_ENCODED = Buffer.from(PWSH_ACTIVITY_SETUP, "utf16le").toString("base64");
function messageOf(error) {
	return error instanceof Error ? error.message : String(error);
}
/**
* Await a provider probe, giving up on it after `ms` — and answering undefined
* then, exactly as a failed one does.
*
* Used for foreground probes, whose answers gate a browser's completion: a call
* that never settles must not be able to strand the watch that asked for it.
*
* @param work - the probe to bound.
* @param ms - how long it may take.
*/
function withTimeout(work, ms) {
	return new Promise((resolve) => {
		const timer = setTimeout(() => resolve(void 0), ms);
		timer.unref?.();
		work.then((value) => {
			clearTimeout(timer);
			resolve(value);
		}, () => {
			clearTimeout(timer);
			resolve(void 0);
		});
	});
}
function sendJson(res, status, body) {
	res.writeHead(status, {
		"content-type": "application/json; charset=utf-8",
		"cache-control": "no-store"
	});
	res.end(JSON.stringify(body));
}
/**
* Answer 405 unless the request uses one of the allowed methods.
*
* @returns true when the handler may proceed.
*/
function methodAllowed(req, res, allowed) {
	if (allowed.includes(req.method)) return true;
	sendJson(res, 405, {
		ok: false,
		error: "method not allowed"
	});
	return false;
}
async function readBody(req) {
	const chunks = [];
	for await (const chunk of req) chunks.push(Buffer.from(chunk));
	const text = Buffer.concat(chunks).toString("utf8");
	if (text === "") return {};
	const parsed = JSON.parse(text);
	if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("body must be a JSON object");
	return parsed;
}
/**
* Reject a state-changing cross-site request.
*
* The routes are localhost-trusted, but a PTY is a stronger hammer than one
* command, so a request that declares a foreign origin is refused instead of
* being handed a shell. A same-origin `fetch` omits `Origin` on some GETs, so
* an absent header is allowed.
*/
function sameOrigin(req) {
	const origin = req.headers?.origin;
	if (typeof origin !== "string" || origin === "" || origin === "null") return true;
	const host = req.headers?.host;
	if (typeof host !== "string" || host === "") return false;
	try {
		return new URL(origin).host === host;
	} catch {
		return false;
	}
}
function clampInt(value, min, max, fallback) {
	if (typeof value !== "number" || !Number.isFinite(value)) return fallback;
	return Math.min(max, Math.max(min, Math.trunc(value)));
}
/**
* The geometry requested by one open, clamped to what the PTY accepts.
* @param body - the open request.
* @returns column and row counts.
*/
function geometryOf(body) {
	return {
		cols: clampInt(body.cols, MIN_COLS, MAX_COLS, DEFAULT_COLS),
		rows: clampInt(body.rows, MIN_ROWS, MAX_ROWS, DEFAULT_ROWS)
	};
}
/**
* Whether the request carried an explicit geometry.
*
* Only an explicit one may resize a shell the registry already owns: an open
* that omits it (a script, or a future caller that cannot measure) must leave
* the live shell at the size its own browser chose.
*
* @param body - the open request.
*/
function hasGeometry(body) {
	return typeof body.cols === "number" && Number.isFinite(body.cols) && typeof body.rows === "number" && Number.isFinite(body.rows);
}
/**
* Resolve the workdir a session was created with.
*
* `sessions.get` only answers for a live session, so a cold or foreign id
* falls back to the executor's own default instead of guessing.
*/
function workdirFor(ctx, sessionId) {
	if (typeof sessionId !== "string" || sessionId === "") return void 0;
	const sessions = ctx.get("sessions");
	if (sessions === void 0) return void 0;
	try {
		const cwd = sessions.get(sessionId)?.header?.cwd;
		return typeof cwd === "string" && cwd !== "" ? cwd : void 0;
	} catch {
		return;
	}
}
/**
* The directory this process would run an unqualified command in.
*
* Asking the `shell` seam keeps this consistent with the one-shot bash tool
* instead of hard-coding the harness process's own cwd.
*/
function defaultWorkdir(ctx) {
	const shell = ctx.get("shell");
	if (shell !== void 0) try {
		const spec = shell.resolve({ command: "pwd" });
		if (typeof spec?.workdir === "string" && spec.workdir !== "") return spec.workdir;
	} catch {}
	return process.cwd();
}
/**
* Resolve the directory a request must run in.
*
* Two mutually exclusive sources, both Host-authoritative:
*
* - `workspaceId` names a registered Workspace; its canonical directory comes
*   from the Host registry, so the browser never chooses an arbitrary path.
*   An unknown id is an error rather than a silent fallback: running in the
*   wrong directory is worse than refusing.
* - otherwise the session's own workdir, the original single-console behavior.
*/
function resolveWorkdir(ctx, body) {
	if (typeof body.workspaceId === "string" && body.workspaceId !== "") {
		const registry = ctx.get("workspaceRegistry");
		if (registry === void 0) return { error: "workspace registry unavailable" };
		try {
			const workspace = registry.get(body.workspaceId);
			if (workspace === void 0) return { error: `unknown workspace: ${body.workspaceId}` };
			const path = typeof workspace.path === "string" && workspace.path !== "" ? workspace.path : registry.environments?.mainDirectory?.(workspace.defaultEnvironmentId);
			if (typeof path === "string" && path !== "") return { workdir: path };
			return { error: `workspace has no directory: ${body.workspaceId}` };
		} catch (error) {
			return { error: messageOf(error) };
		}
	}
	return { workdir: workdirFor(ctx, body.sessionId) };
}
/** The user's login shell, or the platform's fallback interpreter. */
function resolveShell() {
	const configured = process.env.SHELL;
	if (typeof configured === "string" && configured !== "") return configured;
	if (process.platform === "win32") return process.env.COMSPEC ?? "cmd.exe";
	return "/bin/sh";
}
/** A shell's executable name without its Windows extension. */
function shellName(shell) {
	return basename(shell.replace(/\\/g, "/")).toLowerCase().replace(/\.(?:exe|com)$/, "");
}
/** True for the two PowerShell executables Windows can start. */
function isPowerShell(shell) {
	const name = shellName(shell);
	return name === "powershell" || name === "pwsh";
}
/** Interactive argv for the resolved shell. */
function shellArgv(shell) {
	if (process.platform !== "win32") return [shell, "-i"];
	if (isPowerShell(shell)) return [
		shell,
		"-NoExit",
		"-EncodedCommand",
		PWSH_ACTIVITY_SETUP_ENCODED
	];
	return [shell];
}
/**
* Environment that lets Windows cmd.exe report its prompt.
*
* cmd's own PROMPT is kept, including a user-configured one; the invisible
* marker is appended after it. Other shells are unaffected; a Windows shell
* without a prompt integration still runs, but only its submitting client can
* supply running-state reports.
*/
function activityEnv(shell) {
	if (shellName(shell) !== "cmd") return {};
	const ambient = typeof process.env.PROMPT === "string" && process.env.PROMPT !== "" ? process.env.PROMPT : "$P$G";
	return { PROMPT: ambient.includes("]1337;DSHCT;") ? ambient : `${ambient}${CMD_ACTIVITY_MARK}` };
}
/** Single-quote a value for embedding in a generated zsh startup file. */
function zshQuote(value) {
	return `'${value.replace(/'/g, `'\\''`)}'`;
}
/**
* The `.zshrc` of the generated shim.
*
* zsh cannot be handed a history file through the environment: `HISTFILE` is a
* parameter zsh initializes itself, and macOS `/etc/zshrc` even derives it from
* `ZDOTDIR` as `${ZDOTDIR:-$HOME}/.zsh_history`. `ZDOTDIR` *is* read from the
* environment, so pointing it at this generated directory is the only lever
* left — which in turn means the shim has to keep the real configuration
* working: the user's own `.zshrc` is sourced first, then `HISTFILE` is
* overridden, so everything the user configured still applies.
*
* `INC_APPEND_HISTORY` is what makes the history survive a restart. Without it
* zsh writes `HISTFILE` only when it exits, so a DSH restart kills the shell
* before anything is saved. With it, each command is appended as it is entered,
* and the file is already current when the shell dies.
*
* The shim also repairs `TERM` (see {@link resolveTerminfoName}). It runs after
* the user's own configuration, so a `.zshrc` that sets `TERM` itself still
* wins; only a shell left on the forced `dumb` is re-pointed.
*
* @param userZdotdir - the real `$ZDOTDIR` (or home) the shim stands in for.
* @returns the file body.
*/
function zshShimRc(userZdotdir) {
	return [
		"# Generated by dsh-cool-terminal; rewritten on every terminal start.",
		"# It exists so each console keeps its own shell history.",
		`CT_USER_ZDOTDIR=${zshQuote(userZdotdir)}`,
		"if [[ -r ${CT_USER_ZDOTDIR}/.zshrc ]]; then",
		"  source \"${CT_USER_ZDOTDIR}/.zshrc\"",
		"fi",
		"# The PTY provider forces the terminal name to `dumb`, whose terminfo entry",
		"# cannot address or erase cells: zsh then repaints a line by overwriting it",
		"# with spaces, which blanks the prompt. zle reads TERM only now, on first",
		"# use, so a real entry restores editing. Left alone if the user set TERM.",
		"if [[ ${TERM} == dumb && -n ${CT_TERM-} ]]; then",
		"  export TERM=${CT_TERM}",
		"fi",
		"if [[ -n ${CT_HISTFILE-} ]]; then",
		"  HISTFILE=${CT_HISTFILE}",
		`  : \${HISTSIZE:=${DEFAULT_HISTSIZE}}`,
		`  : \${SAVEHIST:=${DEFAULT_HISTSIZE}}`,
		"  setopt INC_APPEND_HISTORY",
		"fi",
		"# Command activity for the sidebar. The markers are private OSC strings;",
		"# the Host consumes them and never forwards them to xterm.",
		"_dsh_ct_activity_preexec() {",
		"  emulate -L zsh",
		"  local encoded",
		"  encoded=\"$(print -rn -- \"$1\" | command base64 2>/dev/null | command tr -d '\\n')\" || encoded=''",
		"  printf '\\033]1337;DSHCT;run;%s\\a' \"$encoded\"",
		"}",
		"_dsh_ct_activity_precmd() {",
		"  printf '\\033]1337;DSHCT;idle\\a'",
		"}",
		"autoload -Uz add-zsh-hook",
		"add-zsh-hook preexec _dsh_ct_activity_preexec",
		"add-zsh-hook precmd _dsh_ct_activity_precmd",
		""
	].join("\n");
}
/**
* The symlink target of `link`, or undefined when it is absent or not a link.
*
* @param link - path to inspect.
* @returns the recorded target, if any.
*/
function linkTarget(link) {
	try {
		return readlinkSync(link);
	} catch {
		return;
	}
}
/**
* Make `link` point at `source`, or remove it when `source` does not exist.
*
* Re-linked on every start rather than trusted when present: the home directory
* (and so the real `ZDOTDIR`) may have moved since the last run, and a stale
* link would silently drop the user's configuration.
*
* @param source - the real startup file to mirror.
* @param link - the shim entry to point at it.
*/
function relink(source, link) {
	if (!existsSync(source)) {
		rmSync(link, { force: true });
		return;
	}
	if (linkTarget(link) === source) return;
	rmSync(link, { force: true });
	symlinkSync(source, link);
}
/**
* Create (or refresh) the zsh startup shim and return its directory.
*
* Every failure is swallowed by the caller: a shim that cannot be written costs
* one console its private history, and must never keep that console from
* starting.
*
* @param userZdotdir - the real `$ZDOTDIR` (or home) to mirror.
* @returns the shim directory, or undefined when it could not be prepared.
*/
function ensureZshShim(userZdotdir) {
	try {
		mkdirSync(ZSH_SHIM_DIR, { recursive: true });
		for (const name of ZSH_SHIM_LINKS) relink(join(userZdotdir, name), join(ZSH_SHIM_DIR, name));
		writeFileSync(join(ZSH_SHIM_DIR, ".zshrc"), zshShimRc(userZdotdir));
		return ZSH_SHIM_DIR;
	} catch {
		return;
	}
}
/**
* Directories ncurses searches for a compiled terminfo entry.
*
* `TERMINFO` names one directory, `TERMINFO_DIRS` is a colon list where an empty
* element means "the system default", and the rest are the conventional
* fallbacks. Only non-empty entries matter, so the empty ones are dropped.
*/
function terminfoDirs() {
	const configured = (process.env.TERMINFO_DIRS ?? "").split(":");
	return [
		process.env.TERMINFO,
		...configured,
		"/etc/terminfo",
		"/usr/share/terminfo",
		"/usr/lib/terminfo",
		"/lib/terminfo",
		"/usr/local/share/terminfo"
	].filter((dir) => typeof dir === "string" && dir !== "");
}
/** True when `name` resolves to a compiled terminfo entry. */
function hasTerminfoEntry(name) {
	const buckets = [name.charAt(0), name.charCodeAt(0).toString(16)];
	return terminfoDirs().some((dir) => buckets.some((bucket) => existsSync(join(dir, bucket, name))));
}
/**
* A terminfo entry that actually describes the xterm.js screen.
*
* `subprocess-local` hands node-pty `name: 'dumb'`, and node-pty overwrites the
* spawned environment's `TERM` with that name, so every console's shell
* believes it is on a dumb terminal. That entry has no cursor addressing
* (`cup`/`cub1`/`cuf1`) and no erase-to-end-of-line (`el`), so zsh's line editor
* pans the cursor by overwriting cells with spaces: pasting a command, or
* editing mid-line, repaints the prompt as blanks. `TERM` is only consulted
* when the line editor initializes — after the shell's startup file has run —
* so the shim can repair this by re-exporting a real entry.
*
* @returns the entry name to export, or undefined when none is installed.
*/
function resolveTerminfoName() {
	return TERMINFO_CANDIDATES.find(hasTerminfoEntry);
}
/**
* Environment that gives one console its own shell history.
*
* Each console gets its own history file, so ↑ recalls only what that console
* ran and the commands typed here never reach the user's own `~/.zsh_history`.
* The file outlives the shell: reopening the same console (even after a DSH
* restart) reloads the commands it ran before.
*
* zsh and bash are also told to flush as they go, because DSH never lets a
* shell exit cleanly — a restart kills it.
*
* @param shell - the resolved shell path.
* @param consoleId - the browser-side console id, the history's identity.
* @returns extra environment entries; empty when history cannot be isolated.
*/
function historyEnv(shell, consoleId) {
	if (consoleId === "") return {};
	const name = shellName(shell);
	if (name !== "zsh" && name !== "bash") return {};
	const file = historyFilePath(consoleId);
	try {
		mkdirSync(HISTORY_DIR, { recursive: true });
	} catch {
		return {};
	}
	const env = { HISTFILE: file };
	if (name === "zsh") {
		const shim = ensureZshShim(process.env.ZDOTDIR ?? homedir());
		if (shim === void 0) return env;
		env.ZDOTDIR = shim;
		env.CT_HISTFILE = file;
		const term = resolveTerminfoName();
		if (term !== void 0) env.CT_TERM = term;
		return env;
	}
	const ambientPrompt = process.env.PROMPT_COMMAND;
	env.PROMPT_COMMAND = [
		...ambientPrompt === void 0 || ambientPrompt === "" ? [] : [ambientPrompt],
		BASH_HISTORY_FLUSH,
		BASH_ACTIVITY_MARK
	].join("; ");
	return env;
}
function sendEvent(res, event, data) {
	const head = event === void 0 ? "" : `event: ${event}\n`;
	res.write(`${head}data: ${JSON.stringify(data)}\n\n`);
}
/**
* Send one named event to several responses, skipping the ones that are gone.
*
* A browser whose socket died between two writes must not stop the others from
* being told — the foreground verdict in particular, since a client that never
* hears it keeps completion switched off.
*/
function sendEventTo(clients, event, data) {
	for (const client of clients) try {
		if (!client.writableEnded) sendEvent(client, event, data);
	} catch {}
}
/** One chunked, base64-encoded output frame. */
function sendOutput(res, bytes) {
	sendEvent(res, void 0, { d: bytes.toString("base64") });
}
/**
* The PTY registry: one entry per console, shared by every route.
*
* It is created per plugin instance and torn down with the plugin's fiber, so
* stopping or reloading the plugin does not leave orphan shells behind.
*/
var PtyRegistry = class {
	ctx;
	activity;
	sessions = /* @__PURE__ */ new Map();
	/** Console id to live session id, so a reloaded page rejoins its own shell. */
	byKey = /* @__PURE__ */ new Map();
	/** In-flight allocations per console id, so concurrent opens share one shell. */
	pending = /* @__PURE__ */ new Map();
	sequence = 0;
	constructor(ctx, activity) {
		this.ctx = ctx;
		this.activity = activity;
	}
	get(id) {
		return typeof id === "string" ? this.sessions.get(id) : void 0;
	}
	/** The console id naming this request, or '' when the caller gave none. */
	keyOf(body) {
		return typeof body.consoleId === "string" && body.consoleId !== "" ? body.consoleId : "";
	}
	/**
	* The live session a console id is already bound to, if any.
	*
	* A session that has exited is dropped rather than reused: reattaching would
	* hand the user a console whose shell can never come back, which is worse
	* than a fresh prompt.
	*/
	liveFor(key) {
		const id = this.byKey.get(key);
		if (id === void 0) return void 0;
		const session = this.sessions.get(id);
		if (session !== void 0 && session.exited === null) return session;
		if (session !== void 0) this.forget(session);
		else this.byKey.delete(key);
	}
	/** Drop a session from both indexes and cancel its timers. */
	forget(session) {
		session.startup?.cancel();
		session.startup = void 0;
		this.sessions.delete(session.id);
		if (session.key !== "" && this.byKey.get(session.key) === session.id) this.byKey.delete(session.key);
		this.cancelReap(session);
		this.stopForegroundWatch(session);
		this.activity.sessionEnded(session.key, session.id);
	}
	/** Apply one exact shell activity marker to the shared sidebar state. */
	onActivityMarker(session, marker) {
		if (session.key === "") return;
		if (marker.type === "run") {
			session.exactActivity = true;
			this.activity.setRunning(session.key, session.id, marker.command);
			return;
		}
		if (!session.exactActivity && shellName(session.shell) === "bash") {
			const last = readLastHistoryCommand(session.key);
			if (last !== void 0) this.activity.setLastCommand(session.key, last);
		}
		this.activity.setIdle(session.key, session.id);
	}
	/** Cancel a running foreground watch, if any. */
	stopForegroundWatch(session) {
		session.fgToken += 1;
		if (session.fgTimer === void 0) return;
		clearTimeout(session.fgTimer);
		session.fgTimer = void 0;
	}
	/**
	* Whether the shell itself owns the terminal's foreground, or null when this
	* Host cannot tell.
	*
	* `inspectForeground()` reports the PTY's foreground process group, which is
	* the shell's own group (`handle.pid`, since a PTY child starts as its own
	* session leader) exactly while no command is running, and the command's
	* group while one is. That is the difference between "the user is typing a
	* command line", where completion belongs, and "a program is asking
	* something" — a `y/n` confirmation, a password prompt, a REPL — where a
	* popup would fill its suggestion into that program's input instead.
	*
	* Every failure (an unavailable inspector, an unresolvable group, a provider
	* that does not implement the method) answers null: an unobservable terminal
	* must never be mistaken for one with a command running, or completion would
	* silently switch itself off.
	*/
	async shellOwnsTerminal(session) {
		if (session.exited !== null || session.pid <= 0) return null;
		try {
			const group = (await withTimeout(session.handle.inspectForeground(), WATCH_PROBE_TIMEOUT_MS))?.processGroupId;
			if (typeof group !== "number") return null;
			return group === session.pid;
		} catch {
			return null;
		}
	}
	/**
	* Follow the terminal's foreground for a while, publishing every change.
	*
	* Started when a line is submitted (the moment a command may take over) and
	* whenever a browser attaches (which may be mid-command, after a reload).
	* The watch keeps its slowest cadence for as long as a command holds the
	* foreground, because the return of the shell prompt is what ends the
	* suppression on the browser side; it stops once the shell is back after a
	* command was seen, once nobody is attached to tell, or — for a host that
	* cannot observe the foreground at all — after {@link WATCH_MIN_MS} of
	* questions with no answers. Its first verdict is published unconditionally,
	* which is what opens a browser's gate again after a command that began and
	* ended before the first check (see {@link checkForeground}).
	*/
	watchForeground(session) {
		this.stopForegroundWatch(session);
		session.fgStartedAt = Date.now();
		session.fgBusySeen = false;
		session.fgStep = 0;
		this.scheduleForegroundCheck(session, session.fgToken, WATCH_BACKOFF_MS[0]);
	}
	scheduleForegroundCheck(session, token, delay) {
		session.fgTimer = setTimeout(() => {
			session.fgTimer = void 0;
			this.checkForeground(session, token);
		}, delay);
		session.fgTimer.unref?.();
	}
	async checkForeground(session, token) {
		const owns = await this.shellOwnsTerminal(session);
		if (token !== session.fgToken || session.exited !== null) return;
		if (session.clients.size === 0) return;
		const previousOpen = session.fgOpen;
		if (session.key !== "" && !session.exactActivity) {
			if (owns === false) {
				if (previousOpen !== false) this.activity.setRunning(session.key, session.id);
			} else if (owns === true && previousOpen === false) {
				const last = readLastHistoryCommand(session.key);
				if (last !== void 0) this.activity.setLastCommand(session.key, last);
				this.activity.setIdle(session.key, session.id);
			}
		}
		const open = owns !== false;
		if (session.fgStep === 0 || open !== session.fgOpen) {
			session.fgOpen = open;
			sendEventTo(session.clients, "foreground", { shell: open });
		}
		const elapsed = Date.now() - session.fgStartedAt;
		if (owns === false) session.fgBusySeen = true;
		else if (elapsed >= WATCH_MIN_MS) return;
		else if (session.fgBusySeen) return;
		if (session.fgStep < WATCH_BACKOFF_MS.length - 1) session.fgStep += 1;
		this.scheduleForegroundCheck(session, token, WATCH_BACKOFF_MS[session.fgStep]);
	}
	/** Cancel a scheduled record reap, because something is about to read it. */
	cancelReap(session) {
		if (session.reap === void 0) return;
		clearTimeout(session.reap);
		session.reap = void 0;
	}
	/**
	* Keep a finished console's record answerable for a while, so a reconnecting
	* browser still gets its replay, then drop the record and release its id.
	*/
	scheduleReap(session) {
		this.cancelReap(session);
		session.reap = setTimeout(() => {
			this.forget(session);
		}, EXITED_TTL_MS);
		session.reap.unref?.();
	}
	/**
	* Allocate a terminal, register it, and start pumping its output.
	*
	* When the request names a console that already owns a live session, that
	* session is handed back instead of spawning a second shell; a request that
	* carries geometry also resizes it to the browser's current measurement.
	* This is what makes a page reload rejoin the same shell: without it, the
	* reload would orphan the running shell and silently start a second one,
	* which is exactly the "terminal got reset" symptom.
	*/
	async open(body) {
		const key = this.keyOf(body);
		if (key !== "") {
			const existing = this.liveFor(key);
			if (existing !== void 0) {
				if (hasGeometry(body)) {
					const { cols, rows } = geometryOf(body);
					if (cols !== existing.cols || rows !== existing.rows) try {
						await this.resize(existing, cols, rows);
					} catch {}
				}
				return { session: existing };
			}
			const inflight = this.pending.get(key);
			if (inflight !== void 0) return inflight;
		}
		const allocation = this.spawn(body, key);
		if (key !== "") {
			this.pending.set(key, allocation);
			const settle = () => {
				if (this.pending.get(key) === allocation) this.pending.delete(key);
			};
			allocation.then(settle, settle);
		}
		return allocation;
	}
	/**
	* Resize one live terminal to the browser's latest measurement.
	*
	* Calls are chained so overlapping browser resizes reach the PTY in order;
	* the session's remembered geometry changes only after the resize succeeds.
	*/
	resize(session, cols, rows) {
		const apply = async () => {
			if (session.exited !== null || typeof session.handle.resize !== "function") return false;
			if (cols === session.cols && rows === session.rows) return true;
			await session.handle.resize(cols, rows);
			session.cols = cols;
			session.rows = rows;
			return true;
		};
		const result = session.resizes.then(apply, apply);
		session.resizes = result.then(() => void 0, () => void 0);
		return result;
	}
	async spawn(body, key) {
		const subprocess = this.ctx.get("subprocess");
		if (subprocess === void 0 || typeof subprocess.spawnTerminal !== "function") return {
			error: "subprocess service unavailable",
			status: 503
		};
		const target = resolveWorkdir(this.ctx, body);
		if (target.error !== void 0) return {
			error: target.error,
			status: 404
		};
		const cwd = target.workdir ?? defaultWorkdir(this.ctx);
		const shell = resolveShell();
		const id = `t${Date.now().toString(36)}-${(this.sequence += 1).toString(36)}`;
		const { cols, rows } = geometryOf(body);
		const env = {
			TERM: "xterm-256color",
			COLORTERM: "truecolor",
			TERM_PROGRAM: "dsh-cool-terminal",
			FORCE_COLOR: "3"
		};
		env.NO_COLOR = void 0;
		Object.assign(env, activityEnv(shell));
		Object.assign(env, historyEnv(shell, key));
		let handle;
		try {
			handle = await subprocess.spawnTerminal({
				argv: shellArgv(shell),
				cwd,
				env,
				rows,
				cols,
				graceMs: GRACE_MS
			});
		} catch (error) {
			return {
				error: messageOf(error),
				status: 500
			};
		}
		const session = {
			id,
			key,
			handle,
			cwd,
			shell,
			pid: typeof handle.pid === "number" ? handle.pid : 0,
			cols,
			rows,
			replay: [],
			replayBytes: 0,
			clients: /* @__PURE__ */ new Set(),
			exited: null,
			writes: Promise.resolve(),
			resizes: Promise.resolve(),
			keepalive: void 0,
			reap: void 0,
			fgOpen: null,
			fgToken: 0,
			fgTimer: void 0,
			fgStartedAt: 0,
			fgBusySeen: false,
			fgStep: 0,
			exactActivity: false
		};
		this.sessions.set(id, session);
		if (key !== "") this.byKey.set(key, id);
		const activityParser = new ActivityOutputParser();
		handle.output?.on?.("data", (chunk) => {
			const parsed = activityParser.push(Buffer.from(chunk));
			for (const marker of parsed.markers) this.onActivityMarker(session, marker);
			if (parsed.output.length > 0) this.broadcast(session, parsed.output);
		});
		handle.output?.on?.("error", () => {
			this.finish(session, {
				exitCode: null,
				signal: null
			}, "output-failed");
		});
		handle.done.then((outcome) => this.finish(session, {
			exitCode: typeof outcome?.exitCode === "number" ? outcome.exitCode : null,
			signal: typeof outcome?.signal === "string" ? outcome.signal : null
		}), (error) => this.finish(session, {
			exitCode: null,
			signal: null
		}, messageOf(error)));
		const startup = normalizeStartupCommand(body.startup);
		if (startup !== "") this.runStartup(session, startup);
		return { session };
	}
	/** Schedule one command, keeping its listener and timers owned by the shell. */
	runStartup(session, command) {
		const startup = new StartupCommand(session.handle.output, `${command}\r`, (input) => {
			session.startup = void 0;
			this.write(session, input, command);
		});
		session.startup = startup;
		startup.start();
	}
	/** Retain output for replay and push it to every attached browser. */
	broadcast(session, bytes) {
		if (bytes.length === 0) return;
		session.replay.push(bytes);
		session.replayBytes += bytes.length;
		while (session.replayBytes > MAX_REPLAY_BYTES && session.replay.length > 1) {
			const dropped = session.replay.shift();
			session.replayBytes -= dropped?.length ?? 0;
		}
		for (const client of session.clients) if (!client.writableEnded) sendOutput(client, bytes);
	}
	/** Attach one SSE response, replaying what the console already printed. */
	attach(session, res) {
		this.cancelReap(session);
		session.clients.add(res);
		this.ensureKeepalive(session);
		res.writeHead(200, {
			"content-type": "text/event-stream; charset=utf-8",
			"cache-control": "no-store, no-cache, must-revalidate",
			connection: "keep-alive",
			"x-accel-buffering": "no"
		});
		res.flushHeaders?.();
		res.write("retry: 1000\n\n");
		for (const chunk of session.replay) {
			if (res.writableEnded) return;
			sendOutput(res, chunk);
		}
		if (session.exited !== null) {
			sendEvent(res, "exit", session.exited);
			res.end();
			session.clients.delete(res);
			this.stopKeepalive(session);
			this.scheduleReap(session);
			return;
		}
		const detach = () => {
			session.clients.delete(res);
			if (session.clients.size === 0) {
				this.stopKeepalive(session);
				this.stopForegroundWatch(session);
			}
		};
		res.on("close", detach);
		res.on("error", detach);
		if (session.fgOpen !== null) sendEventTo([res], "foreground", { shell: session.fgOpen });
		this.watchForeground(session);
	}
	ensureKeepalive(session) {
		if (session.keepalive !== void 0) return;
		session.keepalive = setInterval(() => {
			for (const client of session.clients) {
				if (client.writableEnded) continue;
				client.write(":\n\n");
			}
		}, KEEPALIVE_MS);
		session.keepalive.unref?.();
	}
	stopKeepalive(session) {
		if (session.keepalive === void 0) return;
		clearInterval(session.keepalive);
		session.keepalive = void 0;
	}
	/**
	* Queue a keystroke behind every earlier one so input order is preserved.
	*
	* A payload carrying a line break is a submission: whatever it starts may
	* take the terminal's foreground away from the shell, so a watch starts with
	* it (every other keystroke can only be the shell editing its own line). On
	* Windows the submitting client also supplies the verified command text,
	* because the foreground group there is always the shell itself.
	*/
	write(session, data, command) {
		if (session.exited !== null) return;
		if (data.includes("\r") || data.includes("\n")) {
			if (session.key !== "" && typeof command === "string" && command.trim() !== "" && this.activity.snapshotFor(session.key).phase !== "running") this.activity.setRunning(session.key, session.id, command);
			this.watchForeground(session);
		}
		session.writes = session.writes.then(() => session.handle.write(data)).catch(() => void 0);
	}
	/**
	* Retire one console and tell every attached browser how it ended.
	*
	* The note a user reads when the Host, not the shell, ended the console is
	* NOT written here: it is displayable copy, so the Browser half owns it and
	* writes it in the language on screen (see `reason` on the exit event).
	* @param session - the console that ended.
	* @param exit - the shell's own exit facts.
	* @param reason - why the Host ended it, when the shell did not; a code for
	*   the causes this package owns, a process message otherwise.
	*/
	finish(session, exit, reason) {
		if (session.exited !== null) return;
		session.exited = reason === void 0 ? exit : {
			...exit,
			reason
		};
		session.startup?.cancel();
		session.startup = void 0;
		this.stopKeepalive(session);
		this.stopForegroundWatch(session);
		this.activity.sessionEnded(session.key, session.id);
		for (const client of session.clients) {
			if (client.writableEnded) continue;
			sendEvent(client, "exit", session.exited);
			client.end();
		}
		session.clients.clear();
		this.scheduleReap(session);
	}
	/** Close one console and forget it. */
	async close(id) {
		const session = this.sessions.get(id);
		if (session === void 0) return;
		const live = session.exited === null;
		if (live) session.exited = {
			exitCode: null,
			signal: null
		};
		this.forget(session);
		this.stopKeepalive(session);
		for (const client of session.clients) if (!client.writableEnded) client.end();
		session.clients.clear();
		if (live) try {
			await session.handle.terminate();
		} catch {}
	}
	/** Terminate every live terminal; used by the plugin's disposer. */
	async closeAll() {
		await Promise.all([...this.sessions.keys()].map((id) => this.close(id)));
	}
};
/** Report the workdir the open route would use, without spawning anything. */
async function handleContext(ctx, req, res) {
	const shell = ctx.get("shell");
	if (shell === void 0) {
		sendJson(res, 503, {
			ok: false,
			error: "shell service unavailable"
		});
		return;
	}
	if (!methodAllowed(req, res, ["GET", "POST"])) return;
	let body = {};
	if (req.method === "POST") try {
		body = await readBody(req);
	} catch (error) {
		sendJson(res, 400, {
			ok: false,
			error: messageOf(error)
		});
		return;
	}
	const target = resolveWorkdir(ctx, body);
	if (target.error !== void 0) {
		sendJson(res, 404, {
			ok: false,
			error: target.error
		});
		return;
	}
	try {
		sendJson(res, 200, {
			ok: true,
			workdir: shell.resolve(target.workdir === void 0 ? { command: "pwd" } : {
				command: "pwd",
				workdir: target.workdir
			}).workdir
		});
	} catch (error) {
		sendJson(res, 500, {
			ok: false,
			error: messageOf(error)
		});
	}
}
/** Allocate one terminal for a console. */
async function handleOpen(registry, req, res) {
	if (!methodAllowed(req, res, ["POST"])) return;
	let body;
	try {
		body = await readBody(req);
	} catch (error) {
		sendJson(res, 400, {
			ok: false,
			error: messageOf(error)
		});
		return;
	}
	const opened = await registry.open(body);
	if ("error" in opened) {
		sendJson(res, opened.status, {
			ok: false,
			error: opened.error
		});
		return;
	}
	const { session } = opened;
	let user = "";
	try {
		user = userInfo().username;
	} catch {}
	sendJson(res, 200, {
		ok: true,
		terminalId: session.id,
		pid: session.pid,
		cwd: session.cwd,
		shell: basename(session.shell),
		activity: process.platform === "win32" ? "client" : "shell",
		user,
		host: hostname()
	});
}
/** Stream one console's output; the response stays open until it exits. */
function handleStream(registry, req, res) {
	if (!methodAllowed(req, res, ["GET"])) return;
	let id = null;
	try {
		id = new URL(req.url ?? "/", "http://localhost").searchParams.get("terminalId");
	} catch {
		id = null;
	}
	const session = registry.get(id ?? void 0);
	if (session === void 0) {
		sendJson(res, 404, {
			ok: false,
			error: "unknown terminal"
		});
		return;
	}
	registry.attach(session, res);
}
/** Seed and return the sidebar activity for the consoles this page knows. */
async function handleActivity(activity, req, res) {
	if (!methodAllowed(req, res, ["POST"])) return;
	let body;
	try {
		body = await readBody(req);
	} catch (error) {
		sendJson(res, 400, {
			ok: false,
			error: messageOf(error)
		});
		return;
	}
	const consoleIds = (Array.isArray(body.consoleIds) ? body.consoleIds : []).filter((id) => typeof id === "string" && id !== "").slice(0, 500);
	sendJson(res, 200, {
		ok: true,
		activities: activity.seed(consoleIds)
	});
}
/** The shared activity stream every open terminal sidebar subscribes to. */
function handleActivityStream(activity, req, res) {
	if (!methodAllowed(req, res, ["GET"])) return;
	activity.attachStream(res);
}
/** Deliver keystrokes exactly as typed, without implicit newline conversion. */
async function handleInput(registry, req, res) {
	await mutateSession(registry, req, res, (session, body) => {
		if (typeof body.data !== "string" || body.data === "") return { ok: true };
		const command = typeof body.command === "string" ? body.command : void 0;
		registry.write(session, body.data, command);
		return { ok: true };
	});
}
/** Resize a live terminal's PTY after its browser pane changed size. */
async function handleResize(registry, req, res) {
	if (!methodAllowed(req, res, ["POST"])) return;
	let body;
	try {
		body = await readBody(req);
	} catch (error) {
		sendJson(res, 400, {
			ok: false,
			error: messageOf(error)
		});
		return;
	}
	if (!hasGeometry(body)) {
		sendJson(res, 400, {
			ok: false,
			error: "terminal geometry is required"
		});
		return;
	}
	const session = registry.get(body.terminalId);
	if (session === void 0) {
		sendJson(res, 404, {
			ok: false,
			error: "unknown terminal"
		});
		return;
	}
	const { cols, rows } = geometryOf(body);
	try {
		sendJson(res, 200, {
			ok: true,
			resized: await registry.resize(session, cols, rows),
			cols,
			rows
		});
	} catch (error) {
		sendJson(res, 500, {
			ok: false,
			error: messageOf(error)
		});
	}
}
/** Signal the foreground process group (Ctrl+C from the toolbar). */
async function handleSignal(registry, req, res) {
	await mutateSession(registry, req, res, async (session, body) => {
		const signal = typeof body.signal === "string" ? body.signal : "SIGINT";
		if (!TERMINAL_SIGNALS.has(signal)) return {
			error: `unsupported signal: ${signal}`,
			status: 400
		};
		if (session.exited !== null) return {
			ok: true,
			delivered: false
		};
		try {
			return {
				ok: true,
				delivered: true,
				targetPgid: await session.handle.signalForeground(signal)
			};
		} catch (error) {
			return {
				ok: false,
				error: messageOf(error)
			};
		}
	});
}
/** Terminate one console's whole process session. */
async function handleClose(registry, req, res) {
	await mutateSession(registry, req, res, async (session) => {
		await registry.close(session.id);
		return { ok: true };
	});
}
/** Shared validation for the POST routes that address one console. */
async function mutateSession(registry, req, res, run) {
	if (!methodAllowed(req, res, ["POST"])) return;
	let body;
	try {
		body = await readBody(req);
	} catch (error) {
		sendJson(res, 400, {
			ok: false,
			error: messageOf(error)
		});
		return;
	}
	const session = registry.get(body.terminalId);
	if (session === void 0) {
		sendJson(res, 404, {
			ok: false,
			error: "unknown terminal"
		});
		return;
	}
	try {
		sendJson(res, 200, await run(session, body));
	} catch (error) {
		sendJson(res, 500, {
			ok: false,
			error: messageOf(error)
		});
	}
}
function apply(ctx) {
	const activity = new ActivityTracker();
	const registry = new PtyRegistry(ctx, activity);
	/** Every route shares the same cross-site refusal. */
	const guard = (handler) => (req, res) => {
		if (!sameOrigin(req)) {
			sendJson(res, 403, {
				ok: false,
				error: "cross-origin request refused"
			});
			return;
		}
		return handler(req, res);
	};
	/** Register one exact route behind that shared guard. */
	const route = (path, handler) => ctx.webServer.register({
		kind: "exact",
		path,
		handler: guard(handler)
	});
	ctx.effect(() => {
		const disposers = [
			route(ROUTES.context, (req, res) => handleContext(ctx, req, res)),
			route(ROUTES.open, (req, res) => handleOpen(registry, req, res)),
			route(ROUTES.stream, (req, res) => handleStream(registry, req, res)),
			route(ROUTES.input, (req, res) => handleInput(registry, req, res)),
			route(ROUTES.resize, (req, res) => handleResize(registry, req, res)),
			route(ROUTES.signal, (req, res) => handleSignal(registry, req, res)),
			route(ROUTES.close, (req, res) => handleClose(registry, req, res)),
			route(ROUTES.activity, (req, res) => handleActivity(activity, req, res)),
			route(ROUTES.activityStream, (req, res) => handleActivityStream(activity, req, res))
		];
		return () => {
			for (const dispose of disposers) dispose();
			registry.closeAll();
			activity.dispose();
		};
	}, "dsh-cool-terminal: terminal routes");
}
export { ROUTES, apply, inject, name };
