# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

A single-page JavaScript drum kit (from the JavaScript30 course): pressing a keyboard key plays a drum sample and animates the corresponding on-screen key. Pure static HTML/CSS/JS — no build step, no dependencies, no package manager, no tests.

## Running

Open `index-START.html` directly in a browser (double-click or `start index-START.html` on Windows). There is no dev server, bundler, or install step. Browsers load `sounds/*.wav` and `background.jpg` fine over `file://`; if audio is blocked, serve the folder (`python -m http.server`) instead.

## Files

- `index-START.html` — the working file: markup complete, `<script>` at the bottom is empty. This is where the implementation goes.
- `index-FINISHED.html` — the completed reference solution.
- `style.css` — layout and the `.playing` animation state.
- `sounds/` — one `.wav` per instrument, referenced by the `<audio>` elements.

The script is inline in each HTML file — there is no shared `.js` file. Any behavior change must be mirrored in both pages, or the two will drift; `index-START.html` and `index-FINISHED.html` should differ only in the contents of their `<script>` block.

## Architecture

The mapping between input, sound, and UI is carried entirely by the `data-key` attribute, which holds the numeric `KeyboardEvent.keyCode`:

1. A `.key` div with `data-key` renders the visible key (`<kbd>`) and label.
2. An `<audio data-key src="sounds/....wav">` holds the sample for the same key.
3. Keyboard `keydown` (using `e.keyCode`) and `pointerdown` on a `.key` (using `dataset.key`) both call `press(code, source)`, which queries `audio[data-key="${code}"]` and `div[data-key="${code}"]` and plays/resets the audio. The template literal absorbs the number/string difference, so either source works. `release()` is driven by `keyup` and window-level `pointerup`/`pointercancel`.

Adding an instrument therefore requires editing three coordinated places: an HTML key div, a matching `<audio>` element, and a `.wav` file in `sounds/`. A key with no matching `<audio>` is silently ignored by the `if (!audio) return;` guard (see `index-FINISHED.html:70`).

The visual pulse is press/release driven: `press()` adds `.playing` (and `.pointer` for pointer input, which overrides the glow from yellow to green) and records the source in a per-key `Set`; the highlight stays lit while any source is held. `release()` clears both classes only once no source remains, after a minimum visible time (`PULSE_MS`, derived from the CSS transition duration), so quick taps still show a full pulse. A `blur` handler clears all keys in case `keyup`/`pointerup` is lost. Removal deliberately does **not** use `transitionend`: rapid key repeats coalesce or cancel transitions, and a canceled transition fires no `transitionend`, leaving `.playing` stuck on. `audio.currentTime = 0` before `play()` allows rapid retriggering of the same sample.

Input is keyboard and pointer: `keydown` on `window` plus `pointerdown` on each `.key` (covers mouse and touch). Holding a key fires repeated `keydown` events, which retriggers the sample — current behavior, not a bug.

Note: `keyCode` is deprecated but intentional here (it matches the `data-key` values in the markup). Do not migrate it to `e.code`/`e.key` without also updating every `data-key` in both HTML files, since the digit values (65, 83, …) are key codes, not letters.
