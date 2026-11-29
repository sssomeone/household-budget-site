// Hearth Ledger — screenshot driver.
//
// Starts the Hatch Chromium under Xvfb, drives it over the DevTools
// protocol, opens the site at a given hash route and viewport, and
// saves a JPEG. It also collects console errors and failed requests,
// so a bad render fails loudly instead of silently.
//
// Usage:
//   node tools/shoot.mjs <base-url> <shots-json> <out-dir>
//
// shots-json is a list of {file, path, viewport: {width, height}}.
// The WebGL domain policy switches are required for this Chromium
// build to start at all; the policy file at /tmp/webgl-policy.txt
// allows no domains, which is all a local static site needs.
// The site is loaded from a file:// URL with
// --allow-file-access-from-files: this Chromium build blocks every
// navigation to a local server (localhost and 127.0.0.1 both fail
// with ERR_BLOCKED_BY_LOCAL_NETWORK_ACCESS_CHECKS, "initiated by a
// public page"), and file:// is the only local route that renders.
// The entry is a static site, so file:// renders it exactly as a
// server would — same files, same relative URLs, no network.

import { spawn, execFile } from "node:child_process";
import { createHash } from "node:crypto";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { join } from "node:path";

const CHROME = "/opt/meta-chromium/chrome";
const POLICY_FILE = "/tmp/webgl-policy.txt";

const [baseUrl, shotsFile, outDir] = process.argv.slice(2);
if (!baseUrl || !shotsFile || !outDir) {
  console.error("usage: node tools/shoot.mjs <base-url> <shots-json> <out-dir>");
  process.exit(2);
}

const shots = JSON.parse(await readFile(shotsFile, "utf8"));
await mkdir(outDir, { recursive: true });

const policySha = createHash("sha256").update(await readFile(POLICY_FILE)).digest("hex");
const profile = "/tmp/chrome-profile-shoot";
// A fresh port per run: an earlier Chrome that outlived its script
// would otherwise keep the fixed port, and this script would end up
// driving that stale browser (which may lack this run's flags).
const port = 9300 + Math.floor(Math.random() * 200);

const chrome = spawn(
  "xvfb-run",
  [
    "-a", CHROME,
    "--no-sandbox",
    "--disable-gpu",
    "--disable-dev-shm-usage",
    "--no-proxy-server",
    "--no-first-run",
    "--no-default-browser-check",
    "--allow-file-access-from-files",
    "--disable-features=LocalNetworkAccessChecks",
    `--user-data-dir=${profile}`,
    `--remote-debugging-port=${port}`,
    `--hatch-webgl-allowed-domains-file=${POLICY_FILE}`,
    `--hatch-webgl-allowed-domains-sha256=${policySha}`,
    "about:blank",
  ],
  // Detached, so the finally block can kill the whole process group:
  // killing xvfb-run alone leaves its Chrome behind, still holding
  // the debugging port for the next run to trip over.
  { stdio: "ignore", detached: true }
);

/** Wait until the DevTools HTTP endpoint answers. */
async function waitForDevTools() {
  const deadline = Date.now() + 30000;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(`http://127.0.0.1:${port}/json/version`);
      if (res.ok) return;
    } catch {
      // Not up yet.
    }
    await new Promise((r) => setTimeout(r, 300));
  }
  throw new Error("Chrome DevTools endpoint never came up");
}

/** One CDP session over a fresh page target. */
class Session {
  constructor(ws) {
    this.ws = ws;
    this.nextId = 1;
    this.pending = new Map();
    this.consoleErrors = [];
    this.failedRequests = [];
    ws.addEventListener("message", (event) => {
      const msg = JSON.parse(event.data);
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(msg.error.message));
        else resolve(msg.result);
      }
      if (msg.method === "Runtime.exceptionThrown") {
        this.consoleErrors.push(msg.params.exceptionDetails?.text || "exception");
      }
      if (msg.method === "Runtime.consoleAPICalled" && msg.params.type === "error") {
        this.consoleErrors.push(msg.params.args.map((a) => a.value ?? a.description ?? "").join(" "));
      }
      if (msg.method === "Network.loadingFailed") {
        this.failedRequests.push(msg.params.errorText || "load failed");
      }
      if (msg.method === "Network.responseReceived" && msg.params.response.status >= 400) {
        this.failedRequests.push(msg.params.response.url + " -> " + msg.params.response.status);
      }
    });
  }

  send(method, params = {}) {
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  async open() {
    await new Promise((resolve, reject) => {
      this.ws.addEventListener("open", resolve, { once: true });
      this.ws.addEventListener("error", reject, { once: true });
    });
    await this.send("Runtime.enable");
    await this.send("Page.enable");
    await this.send("Network.enable");
    await this.send("Log.enable");
  }
}

let failures = 0;
try {
  await waitForDevTools();
  // Use the browser's first tab for every shot, navigating it in
  // place: targets created through /json/new open in the background,
  // and this build keeps showing their first paint (header and
  // footer, empty view) even after the scripts have rendered. The
  // startup tab is the foreground tab, so its frames stay fresh.
  const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
  const firstPage = targets.find((t) => t.type === "page");
  if (!firstPage) throw new Error("no page target in the browser");
  const ws = new WebSocket(firstPage.webSocketDebuggerUrl);
  const session = new Session(ws);
  await session.open();
  for (const shot of shots) {
    const { width, height } = shot.viewport;
    await session.send("Emulation.setDeviceMetricsOverride", {
      width, height, deviceScaleFactor: 1, mobile: width < 600,
    });
    await session.send("Page.navigate", { url: baseUrl + shot.path });
    // The page is local files, so it loads fast; still give the
    // modules and charts time to run, then confirm the view really
    // rendered before capturing — an empty view must fail loudly.
    await new Promise((r) => setTimeout(r, 2200));
    const rendered = await session.send("Runtime.evaluate", {
      expression: "document.getElementById('view')?.innerHTML.length || 0",
      returnByValue: true,
    });
    const viewLen = rendered.result?.value ?? 0;
    if (viewLen < 500) {
      failures += 1;
      console.error(`${shot.file}: view did not render (innerHTML ${viewLen} chars)`);
      continue;
    }
    const { data } = await session.send("Page.captureScreenshot", {
      format: "jpeg", quality: 88,
    });
    const bytes = Buffer.from(data, "base64");
    const outPath = join(outDir, shot.file);
    await writeFile(outPath, bytes);
    const problems = [...session.consoleErrors, ...session.failedRequests];
    session.consoleErrors = [];
    session.failedRequests = [];
    if (problems.length > 0) {
      failures += 1;
      console.error(`${shot.file}: ${bytes.length} bytes — problems: ${problems.join(" | ")}`);
    } else {
      console.log(`${shot.file}: ${bytes.length} bytes, ${width}x${height}, view ${viewLen} chars, clean`);
    }
  }
  ws.close();
} finally {
  // Kill the whole process group (xvfb-run, Xvfb and Chrome).
  try { process.kill(-chrome.pid, "SIGKILL"); } catch { chrome.kill("SIGKILL"); }
}
if (failures > 0) process.exitCode = 1;
