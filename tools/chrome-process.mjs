// Start and stop headless Chrome for the browser tools, and clean up its temporary
// profile reliably.
//
// Chrome runs several helper processes (GPU, network, crashpad, ...) that keep writing
// to the profile directory after the main process is signalled. Killing only the main
// process and deleting the profile straight away races with them and fails with
// ENOTEMPTY. So Chrome is started in its own process group, and the whole group is
// stopped and waited for before the profile is removed. Removal failures only warn:
// by then every check has already run, so cleanup must never fail the run.
import { spawn } from "node:child_process";
import { rmSync } from "node:fs";

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const usesProcessGroups = process.platform !== "win32";

/** Spawn Chrome as the leader of a new process group (POSIX), so it can be stopped as a whole. */
export function launchChrome(binary, args) {
  return spawn(binary, args, { stdio: "ignore", detached: usesProcessGroups });
}

function signalGroup(child, signal) {
  try {
    if (usesProcessGroups) process.kill(-child.pid, signal);
    else child.kill(signal);
  } catch {
    // ESRCH: the group has already exited.
  }
}

/** Stop Chrome and all of its helper processes, waiting up to `timeoutMs` for them to exit. */
export async function stopChrome(child, timeoutMs = 5000) {
  if (!child?.pid) return; // Never started (spawn error).
  if (child.exitCode === null && child.signalCode === null) {
    const exited = new Promise((resolve) => child.once("exit", resolve));
    signalGroup(child, "SIGTERM");
    await Promise.race([exited, sleep(timeoutMs)]);
  }
  // Helpers can outlive the main process; make sure the whole group is gone.
  signalGroup(child, "SIGKILL");
  await sleep(200);
}

/** Remove a temporary Chrome profile. Warns instead of throwing, so cleanup never fails a run. */
export function removeProfile(profile) {
  try {
    rmSync(profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
  } catch (err) {
    console.error(`Warning: could not remove temporary profile ${profile}: ${err.message}`);
  }
}
