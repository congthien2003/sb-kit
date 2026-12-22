#!/usr/bin/env node
// Checks that pi and herdr are usable, and picks how to reach pi workers. Never installs anything.
const crypto = require("crypto");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { spawnSync } = require("child_process");

const INSTALL = {
  pi: "Install pi (https://pi.dev): npm install -g --ignore-scripts @earendil-works/pi-coding-agent. Then run `pi` once and sign in to a model provider.",
  herdr: "Install Herdr by following the instructions for your system at https://herdr.dev, then open a new terminal.",
};

// Commands are fixed strings; the shell is needed to resolve .cmd launchers on Windows.
function run(command) {
  const result = spawnSync(command, { shell: true, encoding: "utf8", timeout: 30000, windowsHide: true });
  return { ok: !result.error && result.status === 0, output: (result.stdout || result.stderr || "").trim() };
}

function preflight() {
  const problems = [];
  const warnings = [];
  const versions = {};
  for (const tool of ["pi", "herdr"]) {
    const result = run(`${tool} --version`);
    if (result.ok) versions[tool] = result.output.split(/\r?\n/)[0];
    else problems.push({ tool, message: `${tool} was not found or does not run.`, install: INSTALL[tool] });
  }
  if (problems.length) return { ok: false, versions, problems, warnings };

  let transport = "pi-cli";
  if (process.env.HERDR_ENV === "1") {
    if (run("herdr pane current --current").ok) {
      transport = "herdr";
      if (!/^pi: current/m.test(run("herdr integration status").output)) {
        warnings.push("The Herdr integration for pi is missing or outdated, so worker status may be wrong. The user can run: herdr integration install pi");
      }
    } else {
      warnings.push("This session is inside Herdr, but the Herdr server did not respond. Workers will use the pi CLI.");
    }
  }

  const runId = crypto.randomBytes(3).toString("hex");
  const runDir = path.join(os.tmpdir(), `sk-team-${runId}`);
  fs.mkdirSync(runDir);
  return { ok: true, versions, transport, runId, runDir: runDir.replace(/\\/g, "/"), problems, warnings };
}

const result = preflight();
console.log(JSON.stringify(result, null, 2));
process.exitCode = result.ok ? 0 : 1;
