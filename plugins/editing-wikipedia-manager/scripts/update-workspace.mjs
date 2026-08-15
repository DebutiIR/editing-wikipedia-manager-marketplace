#!/usr/bin/env node

import {
  access,
  copyFile as fsCopyFile,
  lstat,
  mkdir,
  readFile,
  realpath,
  rename,
  rm,
  stat,
  writeFile,
} from "node:fs/promises";
import { dirname, isAbsolute, join, relative, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const RELEASE_FILE = "workspace-release.json";
const WORKSPACE_FILE = "shot-notes-workspace.json";
const MARKER_FILE = ".editing-wikipedia-manager-version.json";
const ALLOWED_TARGETS = new Set([
  "Open Shot Notes.html",
  "assets/shot-notes.css",
  "assets/shot-notes.js",
]);
const SEMVER = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/;

function safeRelativePath(value) {
  return (
    typeof value === "string" &&
    value.length > 0 &&
    !value.includes("\\") &&
    !value.split("/").includes("..") &&
    !value.startsWith("/") &&
    !/^[A-Za-z]:/u.test(value)
  );
}

function inside(root, path) {
  const answer = relative(resolve(root), resolve(path));
  return answer === "" || (!answer.startsWith("..") && !isAbsolute(answer));
}

async function exists(path) {
  try {
    await stat(path);
    return true;
  } catch (error) {
    if (error?.code === "ENOENT") return false;
    throw error;
  }
}

async function assertUnlinkedPath(root, path, label, { optional = false } = {}) {
  if (!(await exists(path))) {
    if (optional) return;
    throw new Error(`Missing ${label}.`);
  }
  const info = await lstat(path);
  if (info.isSymbolicLink()) {
    throw new Error(`Unsafe linked path for ${label}.`);
  }
  const actual = await realpath(path);
  if (!inside(root, actual)) {
    throw new Error(`${label} is outside the manager workspace.`);
  }
}

function validateRelease(release) {
  if (
    !release ||
    release.schemaVersion !== 1 ||
    !SEMVER.test(release.version ?? "") ||
    !Array.isArray(release.managedFiles)
  ) {
    throw new Error("Invalid workspace release manifest.");
  }

  const targets = new Set();
  for (const file of release.managedFiles) {
    if (
      !safeRelativePath(file?.source) ||
      !safeRelativePath(file?.target) ||
      !file.source.startsWith("assets/manager-app/") ||
      !ALLOWED_TARGETS.has(file.target) ||
      targets.has(file.target)
    ) {
      throw new Error("Unsafe managed file path in workspace release.");
    }
    targets.add(file.target);
  }
  if (targets.size !== ALLOWED_TARGETS.size) {
    throw new Error("Workspace release omits a required managed file.");
  }
  return release;
}

function workspaceCounts(config) {
  if (
    !config ||
    config.schemaVersion !== 1 ||
    typeof config.managerId !== "string" ||
    config.workspace?.ownerId !== config.managerId ||
    !Array.isArray(config.workspace?.projects)
  ) {
    throw new Error("The selected folder does not contain a valid manager workspace.");
  }
  return config.workspace.projects.reduce(
    (counts, project) => {
      counts.projects += 1;
      for (const block of project?.blocks ?? []) {
        counts.highlights += Array.isArray(block?.annotations) ? block.annotations.length : 0;
        counts.standouts += Array.isArray(block?.standouts) ? block.standouts.length : 0;
      }
      return counts;
    },
    { projects: 0, highlights: 0, standouts: 0 },
  );
}

async function readJson(path, { optional = false } = {}) {
  try {
    return JSON.parse(await readFile(path, "utf8"));
  } catch (error) {
    if (optional && error?.code === "ENOENT") return null;
    throw error;
  }
}

async function createBackupDirectory(workspaceDir, now) {
  const stamp = now().toISOString().replace(/[:.]/gu, "-");
  const root = join(workspaceDir, "backups");
  await assertUnlinkedPath(workspaceDir, root, "backup directory", { optional: true });
  await mkdir(root, { recursive: true });
  let candidate = join(root, `plugin-update-${stamp}`);
  let suffix = 1;
  while (await exists(candidate)) {
    candidate = join(root, `plugin-update-${stamp}-${suffix}`);
    suffix += 1;
  }
  await mkdir(candidate, { recursive: true });
  return candidate;
}

async function copyWithParents(copyFile, source, target) {
  await mkdir(dirname(target), { recursive: true });
  await copyFile(source, target);
}

async function sameBytes(a, b) {
  if (!(await exists(a)) || !(await exists(b))) return false;
  const [left, right] = await Promise.all([readFile(a), readFile(b)]);
  return left.equals(right);
}

async function writeMarker(workspaceDir, marker) {
  const target = join(workspaceDir, MARKER_FILE);
  const temporary = join(workspaceDir, `${MARKER_FILE}.new`);
  await writeFile(temporary, `${JSON.stringify(marker, null, 2)}\n`, { flag: "wx" });
  await rm(target, { force: true });
  await rename(temporary, target);
}

export async function updateManagerWorkspace({
  pluginRoot,
  workspaceDir,
  dryRun = false,
  copyFile = fsCopyFile,
  now = () => new Date(),
}) {
  if (!pluginRoot || !workspaceDir) {
    throw new Error("Both pluginRoot and workspaceDir are required.");
  }
  const release = validateRelease(
    await readJson(join(resolve(pluginRoot), RELEASE_FILE)),
  );
  const absolutePluginRoot = await realpath(resolve(pluginRoot));
  const absoluteWorkspace = await realpath(resolve(workspaceDir));
  await assertUnlinkedPath(absoluteWorkspace, absoluteWorkspace, "manager workspace");
  const workspacePath = join(absoluteWorkspace, WORKSPACE_FILE);
  await assertUnlinkedPath(absoluteWorkspace, workspacePath, "manager workspace data");
  const workspaceBefore = await readFile(workspacePath, "utf8");
  const counts = workspaceCounts(JSON.parse(workspaceBefore));
  const markerPath = join(absoluteWorkspace, MARKER_FILE);
  await assertUnlinkedPath(absoluteWorkspace, markerPath, "workspace version marker", { optional: true });
  const previousMarker = await readJson(markerPath, { optional: true });

  const files = release.managedFiles.map((file) => {
    const source = resolve(absolutePluginRoot, file.source);
    const target = resolve(absoluteWorkspace, file.target);
    if (!inside(absolutePluginRoot, source) || !inside(absoluteWorkspace, target)) {
      throw new Error("Unsafe managed file path in workspace release.");
    }
    return { ...file, targetRelative: file.target, source, target };
  });
  for (const file of files) {
    await access(file.source);
    await assertUnlinkedPath(absolutePluginRoot, file.source, `plugin source ${file.source}`);
    await assertUnlinkedPath(
      absoluteWorkspace,
      dirname(file.target),
      `managed target directory ${dirname(file.target)}`,
      { optional: true },
    );
    await assertUnlinkedPath(
      absoluteWorkspace,
      file.target,
      `managed target ${file.target}`,
      { optional: true },
    );
  }

  const matches = await Promise.all(files.map((file) => sameBytes(file.source, file.target)));
  const current = previousMarker?.version === release.version && matches.every(Boolean);
  const receipt = {
    status: current ? "current" : dryRun ? "would-update" : "updated",
    fromVersion: previousMarker?.version ?? null,
    toVersion: release.version,
    counts,
    managedFiles: files.map(({ targetRelative }) => targetRelative),
  };
  if (current || dryRun) return receipt;

  const backupDir = await createBackupDirectory(absoluteWorkspace, now);
  const existed = new Map();
  for (const file of files) {
    const targetExists = await exists(file.target);
    existed.set(file.target, targetExists);
    if (targetExists) {
      await copyWithParents(
        fsCopyFile,
        file.target,
        join(backupDir, file.targetRelative),
      );
    }
  }
  if (await exists(markerPath)) {
    await fsCopyFile(markerPath, join(backupDir, MARKER_FILE));
  }

  try {
    for (const file of files) {
      await copyWithParents(copyFile, file.source, file.target);
    }
    const workspaceAfter = await readFile(workspacePath, "utf8");
    const countsAfter = workspaceCounts(JSON.parse(workspaceAfter));
    if (workspaceAfter !== workspaceBefore || JSON.stringify(countsAfter) !== JSON.stringify(counts)) {
      throw new Error("Manager workspace data changed during the plugin update.");
    }
    await writeMarker(absoluteWorkspace, {
      schemaVersion: 1,
      version: release.version,
      updatedAt: now().toISOString(),
      managedFiles: receipt.managedFiles,
    });
  } catch (error) {
    for (const file of files) {
      const backup = join(backupDir, file.targetRelative);
      if (existed.get(file.target)) {
        await copyWithParents(fsCopyFile, backup, file.target);
      } else {
        await rm(file.target, { force: true });
      }
    }
    const markerBackup = join(backupDir, MARKER_FILE);
    if (await exists(markerBackup)) {
      await fsCopyFile(markerBackup, markerPath);
    } else {
      await rm(markerPath, { force: true });
    }
    await rm(join(absoluteWorkspace, `${MARKER_FILE}.new`), { force: true });
    throw error;
  }

  return { ...receipt, backupDirectory: backupDir };
}

function parseArguments(argv) {
  const answer = { dryRun: false };
  for (let index = 0; index < argv.length; index += 1) {
    const value = argv[index];
    if (value === "--workspace") answer.workspaceDir = argv[++index];
    else if (value === "--plugin-root") answer.pluginRoot = argv[++index];
    else if (value === "--dry-run") answer.dryRun = true;
    else throw new Error(`Unknown argument: ${value}`);
  }
  return answer;
}

const executedPath = process.argv[1] ? pathToFileURL(resolve(process.argv[1])).href : null;
if (executedPath === import.meta.url) {
  try {
    const arguments_ = parseArguments(process.argv.slice(2));
    const pluginRoot = arguments_.pluginRoot ?? resolve(dirname(fileURLToPath(import.meta.url)), "..");
    const receipt = await updateManagerWorkspace({ ...arguments_, pluginRoot });
    process.stdout.write(`${JSON.stringify(receipt)}\n`);
  } catch (error) {
    process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
    process.exitCode = 1;
  }
}
