import assert from "node:assert/strict";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { spawn } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { startVercelOutputServer } from "./serve-vercel-output.mjs";

const [chromeBin] = process.argv.slice(2);
if (!chromeBin || !existsSync(chromeBin)) {
  console.error("Usage: node tools/production-browser-test.mjs <chrome-binary>");
  process.exit(2);
}

function runNodeScript(args) {
  return new Promise((resolveRun, rejectRun) => {
    const child = spawn(process.execPath, args, { stdio: "inherit" });
    child.once("error", rejectRun);
    child.once("exit", (code, signal) => {
      if (code === 0) resolveRun();
      else rejectRun(new Error(`${args[0]} exited with ${signal ?? `code ${code}`}`));
    });
  });
}

const server = await startVercelOutputServer();
const address = server.address();
const baseUrl = `http://127.0.0.1:${address.port}/`;
const screenshotDirectory = mkdtempSync(join(tmpdir(), "dishari-production-audit-"));

try {
  for (const path of ["/", "/js/site.js"]) {
    const response = await fetch(new URL(path, baseUrl));
    assert.equal(response.status, 200, `Expected ${path} to load successfully`);
    assert.match(
      response.headers.get("content-security-policy") ?? "",
      /script-src 'self'/,
      `Expected production CSP on ${path}`,
    );
  }

  await runNodeScript(["tools/theme-test.mjs", chromeBin, baseUrl]);
  await runNodeScript(["tools/responsive-audit.mjs", chromeBin, baseUrl, screenshotDirectory]);
} finally {
  await new Promise((resolveClose, rejectClose) => {
    server.close((error) => (error ? rejectClose(error) : resolveClose()));
  });
  rmSync(screenshotDirectory, { recursive: true, force: true });
}
