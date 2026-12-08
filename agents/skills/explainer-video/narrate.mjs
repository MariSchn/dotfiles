#!/usr/bin/env node
// Voice an explainer video: speak each line of <project>/script.json with HyperFrames' local
// Kokoro TTS, time the scenes to the audio, and write <project>/timeline.json and the root
// <project>/index.html (root.html with one host per scene and the narration clips).
// Unchanged lines reuse their audio. A scene without lines is silent and lasts its `duration`.
//
// Usage: node narrate.mjs <project-dir>
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

const LEAD = 0.4; // seconds of silence before a scene's first line
const GAP = 0.25; // between lines
const TAIL = 0.8; // after a scene's last line
const PYTHON = join(homedir(), ".local/share/kokoro-tts/bin/python"); // made by install-agents.sh --video

const dir = process.argv[2];
const script = JSON.parse(readFileSync(join(dir, "script.json"), "utf8"));
const voice = script.voice ?? "af_heart";
const speed = script.speed ?? 1;
const round = (t) => Math.round(t * 1000) / 1000;
mkdirSync(join(dir, "assets/voice"), { recursive: true });

function speak(text) {
  const hash = createHash("sha1").update(JSON.stringify([voice, speed, text])).digest("hex");
  const file = `assets/voice/${hash.slice(0, 12)}.wav`;
  const path = join(dir, file);
  if (!existsSync(path)) {
    execFileSync(
      "hyperframes",
      ["tts", text, "--output", path, "--voice", voice, "--speed", String(speed), "--json"],
      { env: { ...process.env, HYPERFRAMES_PYTHON: PYTHON }, stdio: ["ignore", "ignore", "inherit"] },
    );
  }
  const probe = ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path];
  return { file, duration: Number(execFileSync("ffprobe", probe, { encoding: "utf8" })) };
}

let start = 0;
const scenes = script.scenes.map(({ id, lines = [], duration }) => {
  if (!/^[a-z][a-z0-9-]*$/.test(id)) throw new Error(`Scene id "${id}" must be lowercase kebab-case`);
  let t = LEAD;
  const spoken = lines.map((text) => {
    const { file, duration } = speak(text);
    const line = { text, at: round(t), end: round(t + duration), file };
    t += duration + GAP;
    return line;
  });
  if (spoken.length) duration = spoken.at(-1).end + TAIL;
  const scene = { id, start: round(start), duration: round(duration), lines: spoken };
  start += scene.duration;
  return scene;
});
const total = round(start);

const timeline = {
  duration: total,
  scenes: scenes.map(({ lines, ...scene }) => ({
    ...scene,
    lines: lines.map(({ text, at, end }) => ({ text, at, end })),
  })),
};
writeFileSync(join(dir, "timeline.json"), JSON.stringify(timeline, null, 2) + "\n");

const hosts = scenes.map(
  (s) =>
    `      <div id="${s.id}" data-composition-id="${s.id}" data-composition-src="compositions/${s.id}.html" data-start="${s.start}" data-duration="${s.duration}" data-track-index="1" data-track-kind="graphics" data-width="1920" data-height="1080"></div>`,
);
const voices = scenes.flatMap((s) =>
  s.lines.map(
    (l, i) =>
      `      <audio id="vo-${s.id}-${i + 1}" class="clip" src="${l.file}" data-start="${round(s.start + l.at)}" data-duration="${round(l.end - l.at)}" data-track-index="2" data-volume="1"></audio>`,
  ),
);
const root = readFileSync(new URL("root.html", import.meta.url), "utf8")
  .replace("__DURATION__", String(total))
  .replace("__CLIPS__", [...hosts, ...voices].join("\n"));
writeFileSync(join(dir, "index.html"), root);

console.log(`${total.toFixed(1)} s total: ${scenes.map((s) => `${s.id} ${s.duration.toFixed(1)} s`).join(", ")}`);
