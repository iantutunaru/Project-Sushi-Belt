// Capture every request a web page makes (iframes included) with headless Chrome over the DevTools protocol.
//
// Usage: node tools/capture_requests.mjs <url> <seconds> <out.json> [chrome.exe]
//
// Site isolation is switched off so that cross-origin game iframes run in the page's own renderer and
// their requests show up on the page target. For each finished request the output has the URL, HTTP
// status, MIME type and encodedDataLength (bytes on the wire, headers included). A temporary profile is
// used and deleted; nothing is saved from the page.
import { spawn } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const [url, seconds = "40", out = "requests.json",
  chrome = "C:/Program Files/Google/Chrome/Application/chrome.exe"] = process.argv.slice(2);
const port = 9333;
const profile = mkdtempSync(join(tmpdir(), "cap-"));
const proc = spawn(chrome, [
  "--headless=new", `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`,
  "--disable-site-isolation-trials", "--disable-features=IsolateOrigins,site-per-process",
  "--mute-audio", "--window-size=450,800", "--no-first-run", "about:blank",
], { stdio: "ignore" });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let target;
for (let i = 0; i < 50 && !target; i++) {
  await sleep(200);
  try {
    const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
    target = list.find((t) => t.type === "page");
  } catch { /* not up yet */ }
}
if (!target) throw new Error("Chrome did not start");

const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener("open", r, { once: true }));
let id = 0;
const send = (method, params = {}) => ws.send(JSON.stringify({ id: ++id, method, params }));
const reqs = new Map();
ws.addEventListener("message", (ev) => {
  const m = JSON.parse(ev.data);
  const p = m.params;
  if (m.method === "Network.requestWillBeSent") reqs.set(p.requestId, { url: p.request.url });
  if (m.method === "Network.responseReceived") {
    const r = reqs.get(p.requestId) || {};
    Object.assign(r, { status: p.response.status, mime: p.response.mimeType, fromCache: p.response.fromDiskCache });
    reqs.set(p.requestId, r);
  }
  if (m.method === "Network.loadingFinished") {
    const r = reqs.get(p.requestId);
    if (r) r.encodedDataLength = p.encodedDataLength;
  }
  if (m.method === "Network.loadingFailed") {
    const r = reqs.get(p.requestId);
    if (r) r.failed = p.errorText;
  }
});
send("Network.enable");
send("Network.setCacheDisabled", { cacheDisabled: true });
send("Page.navigate", { url });
await sleep(Number(seconds) * 1000);
writeFileSync(out, JSON.stringify([...reqs.values()], null, 1));
console.log(`${reqs.size} requests -> ${out}`);
ws.close();
proc.kill();
await sleep(1000);
try { rmSync(profile, { recursive: true, force: true }); } catch { /* Chrome may still hold files */ }
