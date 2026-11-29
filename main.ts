// Hearth Ledger — the hand-in program (Node 22, standard library only).
//
// The site lives in app/ beside this file: plain static files a browser
// opens at app/index.html, with no build step and nothing loaded over
// the network. This program hands it in: it copies app/ and
// screenshots/ into the output directory and writes dossier.json there,
// the summary the judge reads, built with the vendored make.fun
// library. Leave vendor/makefun-frontend.ts exactly as the kit ships
// it: the scorer rebuilds the dossier with its own copy and the two
// must match byte for byte.
//
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for
// /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  buildDossier,
  DossierError,
  type DossierCaps,
} from "./vendor/makefun-frontend.ts";

const here = fileURLToPath(new URL(".", import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// The caps the scorer enforces on the handed-in directory: the text
// of the dossier, the screenshots, and the size of app/ itself.
const CAPS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};

mkdirSync(out, { recursive: true });
cpSync(join(here, "app"), join(out, "app"), { recursive: true });
if (existsSync(join(here, "screenshots"))) {
  cpSync(join(here, "screenshots"), join(out, "screenshots"), { recursive: true });
}

try {
  writeFileSync(join(out, "dossier.json"), buildDossier(out, CAPS));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: no dossier.json written — ${explainRefusal(out, err)}`);
  process.exitCode = 1;
}

/**
 * Say, in plain words, why buildDossier refused this directory:
 * which cap is over, or which file breaks a rule. Only directory
 * listings and file sizes are read here; the screenshots' bytes are
 * left to buildDossier itself.
 */
function explainRefusal(dir: string, err: Error): string {
  const problems: string[] = [];
  const appDir = join(dir, "app");
  const shotsDir = join(dir, "screenshots");
  const countEntries = (path: string): number => {
    let total = 0;
    for (const entry of readdirSync(path, { withFileTypes: true })) {
      total += 1;
      if (entry.isDirectory()) total += countEntries(join(path, entry.name));
    }
    return total;
  };
  const sumBytes = (path: string): number => {
    let total = 0;
    for (const entry of readdirSync(path, { withFileTypes: true })) {
      const child = join(path, entry.name);
      if (entry.isDirectory()) total += sumBytes(child);
      else if (entry.isFile()) total += statSync(child).size;
    }
    return total;
  };

  try {
    if (!existsSync(appDir)) problems.push("app/ is missing");
    else {
      if (countEntries(appDir) > 993) problems.push("app/ holds more than 993 files and directories");
      if (sumBytes(appDir) > 16777216) problems.push("app/ is over 16 MiB");
      if (!existsSync(join(appDir, "index.html"))) problems.push("app/index.html is missing");
      else if (statSync(join(appDir, "index.html")).size > 1048576) problems.push("app/index.html is over 1 MiB");
    }
  } catch {
    problems.push("app/ could not be read");
  }
  try {
    if (!existsSync(shotsDir)) problems.push("screenshots/ is missing");
    else {
      const shots = readdirSync(shotsDir).filter((name) => !name.startsWith("."));
      if (shots.length === 0) problems.push("screenshots/ holds no image");
      if (shots.length > 4) problems.push(`screenshots/ holds ${shots.length} images (max 4)`);
      for (const name of shots) {
        if (statSync(join(shotsDir, name)).size > 262144) problems.push(`screenshots/${name} is over 256 KiB`);
      }
    }
  } catch {
    problems.push("screenshots/ could not be read");
  }
  if (problems.length === 0) return err.message;
  return `buildDossier refuses this entry (${problems.join("; ")}). buildDossier stopped at: ${err.message}`;
}
