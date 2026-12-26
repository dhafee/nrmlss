import { execFileSync, spawnSync } from "node:child_process";
import { accessSync, constants, mkdirSync, realpathSync, statfsSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { config } from "dotenv";

config({ path: new URL("../.env.ai.local", import.meta.url), quiet: true });

function prepareStorage() {
  const { NRML_AI_VOLUME: volume, NRML_AI_VOLUME_UUID: uuid } = process.env;
  if (!volume || dirname(volume) !== "/Volumes" || !uuid) {
    throw new Error("Set NRML_AI_VOLUME and NRML_AI_VOLUME_UUID in .env.ai.local.");
  }

  // Never create a missing mount point or silently fall back to the startup disk.
  if (!statSync(volume, { throwIfNoEntry: false })?.isDirectory()) {
    throw new Error(`Connect the external drive at ${volume} before running AI tools.`);
  }
  const plist = execFileSync("/usr/sbin/diskutil", ["info", "-plist", volume]);
  const disk = JSON.parse(execFileSync("/usr/bin/plutil", [
    "-convert", "json", "-o", "-", "-",
  ], { input: plist, encoding: "utf8" }));
  if (disk.MountPoint !== volume || disk.VolumeUUID !== uuid ||
      disk.Internal !== false || !disk.Writable) {
    throw new Error(`Expected the configured writable external drive at ${volume}.`);
  }

  const root = join(volume, "NRMLSS-AI");
  const paths = {
    NRML_MODELS_DIR: join(root, "models"),
    NRML_DATASETS_DIR: join(root, "datasets"),
    HF_HUB_CACHE: join(root, "cache", "hub"),
    HF_DATASETS_CACHE: join(root, "cache", "datasets"),
    HF_XET_CACHE: join(root, "cache", "xet"),
    HF_ASSETS_CACHE: join(root, "cache", "assets"),
  };
  for (const dir of [root, join(root, "cache"), ...Object.values(paths)]) {
    try {
      mkdirSync(dir);
    } catch (error) {
      if (error.code !== "EEXIST") throw error;
    }
    if (realpathSync(dir) !== dir || !statSync(dir).isDirectory()) {
      throw new Error(`Unexpected storage path: ${dir}`);
    }
    accessSync(dir, constants.W_OK | constants.X_OK);
  }
  // Keep HF_HOME and its login tokens in the user's existing private location.
  if (disk.FilesystemType === "exfat") paths.HF_HUB_DISABLE_SYMLINKS = "1";
  return { NRML_AI_ROOT: root, ...paths };
}

try {
  const paths = prepareStorage();
  const [mode, command, ...args] = process.argv.slice(2);
  if (!mode) {
    const { bavail, bsize } = statfsSync(paths.NRML_AI_ROOT);
    console.log(`NRMLSS AI storage ready at ${paths.NRML_AI_ROOT} (${(bavail * bsize / 1e9).toFixed(1)} GB free)`);
  } else {
    if (mode !== "run" || !command) throw new Error("Usage: npm run ai:run -- <command> [args...]");
    const child = spawnSync(command, args, { stdio: "inherit", env: { ...process.env, ...paths } });
    if (child.error) throw child.error;
    process.exitCode = child.status ?? 1;
  }
} catch (error) {
  console.error("AI storage launcher:", error.message);
  process.exitCode = 1;
}
