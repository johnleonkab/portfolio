---
name: John Leon portfolio
description: Zero to a hundred; a portrait ringed by floating tiles, a dock whose dial counts 0 to 100 as you scroll, and sections that each move in their own way.
colors:
  paper: "#f6f5f1"
  paper-2: "#ecebe5"
  card: "#ffffff"
  ink: "#1b1a17"
  ink-2: "#66635c"
  ink-3: "#8f8b83"
  rule: "#e0ded6"
  accent: "#d6402a"
  accent-ink: "#b3231a"
typography:
  display:
    fontFamily: "Libre Caslon Display, Georgia, serif"
    fontWeight: 400
  voice:
    fontFamily: "Libre Caslon Text, Georgia, serif"
    fontStyle: italic
  body:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "16px"
    lineHeight: 1.65
rounded:
  tile: "14px"
  pill: "999px"
  portrait: "50%"
spacing:
  column: "640px"
---

# Design

## Overview

The thesis is "zero to a hundred", and the page acts it out. A dock at the bottom holds the navigation, the links and a dial that counts from 0 at the top to 100 at "Say hi". The first screen is a grayscale portrait with white tiles floating around it. As you scroll, the tiles scatter. The thesis then inks in word by word, and the story walks sideways along a dashed road with a little walker. The work stacks into a deck of tinted cards whose numbers count up. Each old mistake is struck through in scarlet as you pass it, and the photos straighten from a tossed pile. The 3D road at `road/` tells the same story in the same paper, ink, scarlet and type.

## Rules

- **One scarlet.** `#d6402a` is for the italic word in each heading, the walker, strike-throughs, the road icon and the dial at 100. Small scarlet text uses `#b3231a`.
- **Two families.** Libre Caslon Display for names, headings and numbers; Libre Caslon Text italic for John's voice; Geist for facts. No mono caps labels, no left-column timeline.
- **Each section moves its own way.** No two sections share an effect; motion always comes from the scroll position, never from a timer.
- **Reduced motion means a plain page.** `main.js` skips every effect, and the story becomes a grid with the numbers already final.
- **Never job-seeking.** Contact is "Say hi".

## Components

- `.dock`: a fixed bar with the `.meter` dial and `.di` icons that magnify on hover, with tooltips.
- `.orbit` / `.tile`: the portrait ring; `--dx`, `--dy` and `--spin` set where each tile flies.
- `.say .w`: the thesis words; `.hot` words turn scarlet.
- `.story .stop`: the story cards. `.hot` is the dark card, `.end` the dashed link to the road. `.road .walker` is the dashed road and the walker.
- `.deck .card`: a sticky stacked card with a `--tint` background. `.num` counts up from `data-from` to `data-to`.
- `.fixes li`: `--k` draws the strike-through and fades in the fix.
- `.table .pol`: a polaroid. `--r`, `--x` and `--y` set how it is tossed; `--k` straightens it.
- `.hi`: "Say hi" over a faint 100.
