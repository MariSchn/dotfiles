---
name: explainer-video
description: Make a narrated, animated explainer video (MP4) of code - research code I implemented, a PR, a branch or a part of the codebase - in the style of popular explainer YouTube channels (3Blue1Brown and the like) - animated visual models and equations that show how it works, usually without showing code. Also short silent previews of UI changes, e.g. for a PR. Use when the user asks for a video, opens a complex PR, or wants to understand a larger change or unfamiliar code; not for small changes or quick questions.
---

# Explainer video

Use this for `/explainer-video`, `$explainer-video`, "make a video of what I implemented", "explain PR #12 in a video", or when I open a complex PR or want to understand a larger change or an unfamiliar part of the code. Small changes and quick questions get a text answer instead. If I asked for something else as well (say, a review), do that too.

After watching, I should understand what the code does, why, and how it works, faster than from reading it. Make it like an animated YouTube explainer (3Blue1Brown, ByteByteGo): animations that show how something works while a voice explains them. Not slides, and not a tour of the code. It works for any subject: a method, a system design, a data pipeline, a concurrency scheme, an algorithm.

## Setup

- Videos are HTML + GSAP compositions rendered by HyperFrames: the `hyperframes` CLI, its skills and a local TTS environment, installed by `./install-agents.sh --video` in my dotfiles. If `hyperframes` is missing, stop and ask me to run that.
- This folder has what you build with:
  - `narrate.mjs` voices the script.
  - `root.html` is the page every video shares: theme, libraries, helpers.
  - `visuals.md` covers how to draw and animate. Read it before designing scenes.
- The `hyperframes` skill is only a reference for what this skill doesn't cover: its Contract and `references/format.md`. Skip its work loop (storylines, `SPEC.md`, `REVIEW.md`, preview approval, desktop app, usage note, memory). Run the installed `hyperframes` directly, never its `plugin-cli.mjs` launcher or `npx`. Add no music or sound effects.
- Keep it local: narration is Kokoro TTS on this machine. Never use HeyGen voices, `/media-use`, cloud rendering, `share` or `snapshot --describe`; they send my code or script to a server.

## 1. Understand

- Read the code and its context:
  - For a PR or branch, the description, diff and commits.
  - Then the code around the change, its callers, configs and tests.
  - For research code, also the README, the paper or method it implements, and any results.
  - Run it if that's cheap and helps.
- Pin down:
  - the problem;
  - the one core idea;
  - one concrete example that travels through it (a real batch with its real shapes, a request, a file);
  - what's tricky: assumptions, edge cases, trade-offs, the alternative not taken, what to check.
- Everything the video claims must be true to the code. Verify what you're unsure of, or leave it out. Numbers come from the code, configs or results; mark illustrative ones as such.

## 2. Story and visual model

- First find the visual model: the system drawn as a few simple objects (tokens, tensor grids, layers, experts, services, queues, GPUs, files), one fixed shape and hue per concept. Then show the idea as motion in that model: data flowing, values changing, a quantity growing or decaying, the new piece doing its job. `visuals.md` lists patterns by the shape of the idea.
- Pick the story shape by subject:
  - **A method or algorithm** (most research code): the problem in a concrete case, the core idea as a picture, its math or mechanism built from the picture, the example worked step by step, the tricky parts, then the idea again in one line.
  - **A system**: the whole at a glance, one request (or job, or batch) followed through it, a zoom into the part that matters, then what happens under load or failure.
  - **A change**: the old behaviour and its problem, the change, the same example through the new code, then what to check.
- Intuition before formulas. Name the real concepts (e.g. "a multi-armed bandit", "an upper confidence bound", "consistent hashing") so I can look them up.
- Label objects with the real names from the code (`TopKRouter`, `expert_bias`, `api.py`) so I can map the picture to the code. Show code only when one specific line is the point, and then only a few lines.

## 3. Script and voice

- Project folder: `~/.cache/explainer-videos/<repo>-<topic>/`. Write `script.json`:

  ```json
  { "scenes": [{ "id": "problem", "lines": ["Every token picks two of sixteen experts.", "..."] }] }
  ```

  - Optional top-level `voice` (default `af_heart`; list them with `hyperframes tts --list`) and `speed` (default 1).
  - A scene with `"duration": <seconds>` instead of `lines` is silent.
- One idea per scene, a short kebab-case id, 2-6 lines. Each line is one spoken sentence of at most about 20 words, and a cue where the picture changes.
- Write for the ear. Read no symbols or code aloud: say names and formulas in words, numbers as they are spoken ("zero point nine nine"), and spell acronyms out as letters ("U C B").
- About 150 spoken words a minute; 1-3 minutes for a focused change, up to 5 for a large one.
- Run `node <this skill's folder>/narrate.mjs <project>`. It speaks every line and writes:
  - `timeline.json`: per scene `start` and `duration`, per line `at` and `end` in seconds from the scene's start;
  - the root `index.html`: theme, one host per scene, the narration.
- Rerun it after every script change, and never edit `index.html`. If a line takes much longer than its word count suggests, it was misread: rephrase it.

## 4. Scenes

One file per scene, `compositions/<id>.html`:

```html
<template>
  <style>
    #root { position: absolute; inset: 0; }
  </style>
  <div id="root" data-composition-id="<id>" data-width="1920" data-height="1080">
    <div class="world" id="<id>-world">
      <!-- elements, ids prefixed with "<id>-" -->
    </div>
  </div>
  <script>
    prepare();
    const tl = gsap.timeline({ paused: true });
    // tl.fromTo("#<id>-router", { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: 0.6, ease: "expo.out" }, <at of the line that names it>);
    tl.fromTo("#<id>-world", { opacity: 1 }, { opacity: 0, duration: 0.4, immediateRender: false }, <duration - 0.5>);
    window.__timelines["<id>"] = tl;
  </script>
</template>
```

- Time each reveal to the `at` of the line that names it. A word inside a line comes about 0.3 s per word after the line's `at`.
- Build the picture up one part per line instead of showing it all at once. Something should change every few seconds, and the final state holds until the scene ends.
- Draw with HTML, CSS and inline SVG, using the classes and helpers in `root.html`: nodes, chips, cells, `arrow()`, `travel()`, `camera()`, `plot()`, math, icons. `visuals.md` documents them, along with the rules that keep seeked frames right: only `fromTo`, `immediateRender: false` on later tweens, no callbacks or timers, and in scene JS never `#root` and only class selectors scoped to the scene.
- Fade each scene in and out, or carry shared parts across the cut (`visuals.md`, "Between scenes").

## 5. Check

- `hyperframes check <project> --json`: fix every error, and every warning that applies. Info findings about intended layout (a label wider than its column, a zoomed frame) can stay.
- `hyperframes snapshot <project> --at <s1,s2,...>`: take at least one frame per scene after its last reveal (scene `start` + last line's `at` + 1), plus the busiest moments. Read the contact sheets and look at every frame:
  - overlapping, clipped or unreadable text;
  - empty or cluttered frames;
  - elements showing before their cue;
  - whether the picture matches what the voice says at that moment.
- Fix and look again.

## 6. Render and report

- Render with `hyperframes render <project> --output <project>/renders/<name>.mp4 --experimental-fast-capture=false`. That gives the screenshot capture `snapshot` uses, instead of an experimental one.
- Check with `ffprobe` that the duration matches `timeline.json` and there is an audio stream. Look at a few frames of the MP4 (`ffmpeg -ss <t> -i <mp4> -frames:v 1 <png>`).
- Report:
  - First line: `Done: [<name>.mp4](<absolute path>) (m:ss)` and the core idea in one sentence.
  - Then one line per scene: its start (`m:ss`), what it shows, and the code it maps to as `path:line`.
  - Then anything the video simplifies that I should read in the code.
- Keep the project folder for follow-up edits.

## UI changes

- An explainer of a UI change walks through the real UI instead of a drawn model.
- A preview, when I just want to see a UI change or show it in a PR:
  - 15-60 s of the changed flow, from start to result;
  - silent: scenes with `duration`, and a short caption on screen per step;
  - under 10 MB for GitHub (raise `--crf` if needed).

  GitHub has no API for video uploads: give me the file to drag into the PR, and don't commit it.
- Capture:
  - Run the app as the project's docs say, and `npm install playwright-core` in the project folder.
  - Write `capture.mjs` to drive my Chrome (`chromium.launch({ channel: "chrome" })`, a 16:9 viewport such as 1440×810 with `deviceScaleFactor: 2`) through the flow.
  - Save a screenshot per state to `assets/`, plus the bounding box of the element each step acts on. Scenes then pan and zoom to that box and outline it.
  - For a before state, run the base revision from a temporary `git worktree` and remove it afterwards.
