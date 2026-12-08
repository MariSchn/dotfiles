# Visuals

How to draw and animate explainer scenes with the helpers in `root.html`. Read it before designing the visual model.

## Principles

- One visual model for the whole video: the same objects, shapes, hues and positions from scene to scene, so the viewer learns it once. A scene adds to the model or zooms into it; it doesn't start over.
- Show one change at a time, when the voice names it. Motion carries meaning: things flow, grow, fade or split because that is what happens in the code.
- One hue per concept, everywhere: object, label, equation term and plot line. Keep `--muted` for context and `--red` for errors and failures.
- At most about seven things in focus. Dim what is no longer the point (opacity 0.3) instead of deleting it, and clear the stage between ideas.
- Real names on labels (`TopKRouter`, `api.py`, `expert_bias`) and real numbers from the code, configs or runs. Mark illustrative numbers ("illustrative: c = 0.1") in small muted text.

## Patterns

Pick by the shape of the idea; most videos combine two or three.

- **System or architecture**: components as `.node`s with icons, calls as `arrow()`s. Follow one request: a `.chip` (`GET /users`, a token, a job) `travel()`s hop by hop, and the responses run back on offset arrows. Queues and caches are nodes whose items are chips that stack up and drain. For failure, turn a node `--red` and stop the chip with an ✕. For scale, duplicate a node into a row of replicas. Group a boundary (a GPU, a process, a region) in a rounded `--rule` border with a label.
- **Protocol or sequence over time**: participants as nodes in a row with vertical lifelines under them. Messages are horizontal arrows between zero-size anchor divs placed at increasing heights on the lifelines (`gap: 0`), drawn in order, each with a `label`.
- **Concurrency, parallelism, schedules, failures over time**: swimlanes, one row per thread, rank, GPU or device. Work is a bar along a shared time axis, waits are gaps, and a sync point (barrier, all-reduce) or a broadcast is a vertical line across the lanes. A playhead reveals the order: lay the whole timeline out up front, cover it with a `--ground` rectangle whose left edge is the playhead line, and slide both to the right, pausing where the voice explains. Labels go above the cover, with a `--ground` background so the playhead passes behind them.
- **Data and pipelines**: stages left to right as nodes, the data as grids of `.cell`s with their shape as a label (`[B, T, D]`). Show each transform as what it does to the cells: they move, merge, split, reorder or change colour. Follow one item through all stages.
- **Algorithms and data structures**: an array is a row of cells with indices under it, and pointers are small labels or arrows that slide along it. Trees and graphs are nodes joined by `arrow(..., { ends: "-" })` edges; mark a visit with a ring and the frontier with a hue. Fill a table (DP, attention scores) cell by cell, with arrows from the cells each one depends on.
- **Math and ML**: put the equation at the top and build it term by term as the voice names each part (`\htmlClass` parts fading in), each term in its concept's hue. Under it, a picture of what the equation does: `plot()` of the real formula, bars per expert, class or token, a histogram, a curve over training. Pulse a term when it is named, and give symbols a one-line legend under the equation (`n` rounds so far).
- **A change (PR)**: before, then after, in the same layout. Show the old behaviour and its problem, then let the new piece slide in, morph or light up, and replay the same example through it. If both must be seen at once, use a split screen with the same model on both sides.
- **Zoom levels**: start with the whole system, `camera()` into the component that changed, show its detail, then zoom back out to place it. Put the detail (an equation, a worked example) in a panel outside the `.world`, so it doesn't zoom, on the side the camera leaves free; to frame a point rather than an element, `camera()` a zero-size div placed there.
- **Another view of the same objects**: when the story needs a different picture (the devices of a system diagram as lanes on a timeline), move the objects into their new places (shrink and fly them to the lane headers) instead of cutting.

## Layout and type

- The frame is 1920×1080. Keep content inside x 96–1824 and y 54–1026. Use the top band (about y 70–300) for an equation or title and the rest as the stage.
- Text: labels at least 28 px, sentences at least 40 px, titles 64–96 px, a few words each; the voice carries the explanation. `.title` is 72 px, `.label` 30 px.
- Give everything that arrows connect, or that you measure, a fixed size in CSS. Lay rows out with flex or grid, and absolute positions on a coarse grid.
- Hues: `--blue --teal --green --yellow --orange --purple --red` on `--ground`, with `--panel` for surfaces, `--rule` for borders and `--ink`/`--muted` for text. Fonts `--font` (Inter) and `--mono` (JetBrains Mono).

## Toolkit

`root.html` loads GSAP 3 with DrawSVG, MotionPath and MorphSVG, plus KaTeX, highlight.js and Lucide icons, and defines:

- `prepare()`: call it first in every scene script. It renders `<i class="icon" data-icon="database">` as a [Lucide](https://lucide.dev/icons) icon in `currentColor`, `<div class="math">` (display) and `<span class="math">` (inline) as TeX, where `\htmlClass{<id>-term}{...}` marks a term to colour or animate, and `<pre class="code" data-lang="python">` as highlighted code with one `.ln` per line.
- Classes:
  - `.world` wraps a scene's content.
  - `.node` is a component box (icon, name, `<small>` detail), and `--c` sets its hue: `<div class="node" style="--c: var(--teal)">`.
  - `.chip` is a pill for messages, tokens and settings; `.cell` is a 64 px grid cell; `.label` is muted text; `.title` is a scene title.
  - All but `.cell` are absolutely positioned.
- `arrow(from, to, { color, width, bend, offset, gap, ends, label })` connects two elements' edges and returns its `<g>`.
  - `ends` is `"->"`, `"<->"` or `"-"`.
  - `bend` curves it by that many px.
  - `offset` shifts it sideways, so `arrow(a, b, { offset: 16 })` and `arrow(b, a, { offset: 16 })` run side by side.
  - `label` sits beside its middle; `g.mid` is the middle point.
  - Reveal it with `tl.add(drawArrow(g, duration), at)`.
- `travel(el, g, duration)`: moves `el`, centred, along an arrow: `tl.add(travel(chip, g), at)`. Until then `el` stays where its CSS puts it: hide it, or place it at the arrow's start.
- `camera(world, el, zoom)`: the `.world` transform that centres `el`; `camera(world)` is the full view. `tl.fromTo(world, camera(world), camera(world, el, 2), at)`.
- `plot(svg, { x: [x0, x1], y: [y0, y1] })` draws axes in an `<svg>` of fixed size. It returns:
  - `line(points or fn, color)`: a path to draw on with `drawSVG`.
  - `dot(x, y, color)`.
  - `at(x, y)`: the pixel position of a data point, for placing labels.
- `hue("teal")`: a theme colour's value, for colour tweens (GSAP can't interpolate `var()`).

Recipes:

- Fade in and rise: `tl.fromTo(el, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.5, ease: "power2.out" }, at)`.
- Pop in a list: `tl.fromTo(items, { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: 0.4, stagger: 0.05, ease: "back.out(2)" }, at)`.
- Bars grow: animate `height` (or `width`) from 0, with a function per element: `{ height: (i) => values[i] * 10 }`.
- Pulse a term or a node: `{ scale: 1 }` to `{ scale: 1.3, yoyo: true, repeat: 1, duration: 0.25 }`. Math terms need `display: inline-block` and at most 1.2, or they run into their neighbours.
- Highlight: fade in a ring element over the target (`position: absolute; inset: -8px; border: 4px solid ...`) rather than restyling the target.
- Counter: `tl.fromTo(el, { innerText: 0 }, { innerText: 128, snap: { innerText: 1 }, duration: 1 }, at)`. Formatted (a clock, a percentage): `modifiers: { innerText: format }` instead of `snap`, e.g. a countdown `{ innerText: 1500 }` to `{ innerText: 1485, duration: 15, ease: "none", modifiers: { innerText: mmss } }`. A counter shows its start value from the scene's start: if it should show something else before it starts, crossfade from a second element.
- Draw any SVG stroke: `{ drawSVG: "0%" }` to `{ drawSVG: "100%" }`. Morph one path into another: `{ morphSVG: "#other-path" }`.
- Swap text: fade one element out, then another in at the same place (overlapping, they blur into each other); never change `innerHTML` during the timeline.

## Rules that keep frames right

Frames are rendered by seeking the timeline to each time, often out of order. Everything on screen must be a function of time only.

- Every tween is a `fromTo` on the scene's paused timeline. An element's first `fromTo` renders its start state at once. Give its later tweens of the same property `immediateRender: false`, or the last one's start state shows from the beginning.
- No `tl.call`, timers, `Math.random`, `Date`, CSS transitions or CSS animations.
- Measure layout only while the script runs, as the helpers do. Never use a plugin option that measures during a tween (MotionPath's `align`).
- Selectors in scene scripts search the whole page. Never select `#root`: the runtime strips the scene root's id, so `#root` finds the main page's root. And scope class selectors to the scene (`#<id>-world .label`), or they also match other scenes' elements. In scene CSS, `#root` is rewritten to the scene's root: start rules with it (`#root .label`).
- GSAP folds the CSS `translate` property into its own `x`/`y`. On an element you move with GSAP, centre with `xPercent`/`yPercent` instead. `translate` is fine on elements you only fade.
- Transforms do nothing on inline elements, and inline `<i>`/`<span>` ignore width and height: use `display: inline-block` or `block`.
- An element at its zero state may still paint (the border of a zero-height bar): fade it in too.
- Don't measure inside math (KaTeX fonts load late) or place labels against glyphs. Use a legend line under the equation instead.

## Between scenes

The narration leaves about 1.2 s between scenes: 0.8 s after a scene's last line and 0.4 s before the next scene's first line. Fade the scene's `.world` out over its last 0.4 s, and fade the next scene in during its first 0.4 s. When two scenes share part of the picture, keep that part exactly in place across the cut: the first scene clears everything else, and the second starts with the shared part already visible. The viewer then sees one continuous picture.
