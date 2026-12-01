import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createServer } from "node:net";
import { fileURLToPath } from "node:url";
import { after, before, test } from "node:test";

const root = fileURLToPath(new URL("..", import.meta.url));
const cli = fileURLToPath(
  new URL("../node_modules/@marko/run/dist/cli/index.mjs", import.meta.url),
);

function getFreePort() {
  return new Promise((resolve, reject) => {
    const server = createServer();
    server.unref();
    server.on("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      server.close(() => resolve(port));
    });
  });
}

async function waitForServer(baseUrl, child) {
  let stderr = "";
  child.stderr.on("data", (chunk) => {
    stderr += chunk.toString();
  });

  for (let i = 0; i < 100; i++) {
    if (child.exitCode !== null) {
      throw new Error(`marko-run dev exited early (${child.exitCode}): ${stderr}`);
    }
    try {
      await fetch(`${baseUrl}/healthz`);
      return;
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 150));
    }
  }
  throw new Error(`Timed out waiting for marko-run dev on ${baseUrl}: ${stderr}`);
}

let serverProcess;
let baseUrl;

before(async () => {
  const port = await getFreePort();
  baseUrl = `http://127.0.0.1:${port}`;
  serverProcess = spawn(process.execPath, [cli, "dev", "--port", String(port)], {
    cwd: root,
    stdio: ["ignore", "pipe", "pipe"],
  });
  await waitForServer(baseUrl, serverProcess);
});

after(async () => {
  if (serverProcess && serverProcess.exitCode === null) {
    const exited = new Promise((resolve) => serverProcess.once("exit", resolve));
    serverProcess.kill("SIGTERM");
    await exited;
  }
});

test("GET /healthz returns 200 ok with Cache-Control: no-store", async () => {
  const res = await fetch(`${baseUrl}/healthz`);
  assert.equal(res.status, 200);
  assert.match(res.headers.get("content-type") ?? "", /^text\/plain\b/i);
  assert.equal(res.headers.get("cache-control"), "no-store");
  assert.equal(await res.text(), "ok");
});

test("HEAD /healthz returns 200 with Cache-Control: no-store and empty body", async () => {
  const res = await fetch(`${baseUrl}/healthz`, { method: "HEAD" });
  assert.equal(res.status, 200);
  assert.match(res.headers.get("content-type") ?? "", /^text\/plain\b/i);
  assert.equal(res.headers.get("cache-control"), "no-store");
  assert.equal(await res.text(), "");
});
