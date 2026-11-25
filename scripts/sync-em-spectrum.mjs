import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

const portfolioRoot = process.cwd();
const sourcePath = process.env.EM_SPECTRUM_PATH
  ? path.resolve(portfolioRoot, process.env.EM_SPECTRUM_PATH)
  : path.resolve(portfolioRoot, "..", "EM_Spectrum", "em-spectrum");
const outputPath = path.resolve(portfolioRoot, "public", "em-spectrum");

function run(command, args, cwd, env = {}) {
  const result = spawnSync(command, args, {
    cwd,
    stdio: "inherit",
    shell: process.platform === "win32",
    env: { ...process.env, ...env },
  });

  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}

function copyRecursive(source, destination) {
  if (!fs.existsSync(source)) {
    throw new Error(`Source does not exist: ${source}`);
  }

  fs.mkdirSync(destination, { recursive: true });

  for (const entry of fs.readdirSync(source, { withFileTypes: true })) {
    const sourceEntry = path.join(source, entry.name);
    const destinationEntry = path.join(destination, entry.name);

    if (entry.isDirectory()) {
      copyRecursive(sourceEntry, destinationEntry);
    } else {
      fs.copyFileSync(sourceEntry, destinationEntry);
    }
  }
}

if (!fs.existsSync(sourcePath)) {
  // In CI a missing source would deploy a site whose /em-spectrum/ is a 404 behind
  // a green run. Fail instead, so Pages keeps the last good deployment live.
  if (process.env.CI) {
    console.error(`[sync-em-spectrum] Source not found at ${sourcePath}. Failing the CI build.`);
    process.exit(1);
  }
  console.log(`[sync-em-spectrum] Source not found at ${sourcePath}. Skipping sync.`);
  process.exit(0);
}

console.log(`[sync-em-spectrum] Building EM Spectrum from ${sourcePath}`);
// Tested against next/package.json, not the node_modules directory. A partial
// install leaves that directory in place with hundreds of packages but without
// the one file Turbopack resolves, so the directory test passed, the repair was
// skipped, and the build ran against a tree it could not fix from here. This is
// the exact file whose absence produced that failure.
if (!fs.existsSync(path.join(sourcePath, "node_modules", "next", "package.json"))) {
  // npm install (not ci): EM Spectrum pulls native optional deps (Tailwind v4
  // oxide, lightningcss) whose transitive @emnapi versions resolve differently
  // on the CI (Linux) host than in the Windows-authored lockfile. `npm ci` is
  // strict and hard-fails on that drift ("Missing @emnapi/runtime from lock
  // file"); `npm install` resolves per-platform and builds cleanly.
  run("npm", ["install", "--no-audit", "--no-fund"], sourcePath);
}
run("npm", ["run", "build"], sourcePath, { NEXT_PUBLIC_BASE_PATH: "/em-spectrum" });

const sourceOut = path.join(sourcePath, "out");
if (!fs.existsSync(sourceOut)) {
  console.error("[sync-em-spectrum] Build completed but out/ was not found.");
  process.exit(1);
}

fs.rmSync(outputPath, { recursive: true, force: true });
copyRecursive(sourceOut, outputPath);

console.log(`[sync-em-spectrum] Synced build into ${outputPath}`);

// Clean up source if it lives inside our workspace (CI checkout)
const relative = path.relative(portfolioRoot, sourcePath);
if (relative && !relative.startsWith("..") && !path.isAbsolute(relative)) {
  fs.rmSync(sourcePath, { recursive: true, force: true });
  console.log(`[sync-em-spectrum] Cleaned up source checkout at ${sourcePath}`);
}
