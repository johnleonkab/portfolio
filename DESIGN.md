---
name: John Leon portfolio
description: A calm personal homepage; a portrait ringed by floating tiles, a dated timeline, quiet folds, and a 3D road in the same paper and ink.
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
  label:
    fontFamily: "Geist Mono, ui-monospace, monospace"
    fontSize: "11.5px"
    letterSpacing: ".08em"
    textTransform: uppercase
rounded:
  tile: "14px"
  pill: "999px"
  portrait: "50%"
spacing:
  column: "640px"
---

# Design

## Overview

A personal homepage, not a pitch. The first screen is a grayscale portrait with white app-like tiles drifting around it (LinkedIn, X, GitHub, the road, the work), then the name in Libre Caslon Display and one italic line. Below, a single 640px column carries the story as a dated timeline and the rest as folds a reader opens if they want more. The 3D road at `road/` tells the same story in the same paper, ink, scarlet and type.

## Rules

- **One scarlet.** `#d6402a` marks the label underline, era names, the "Walk the road" pill, the road's accents and link hovers. Small scarlet text uses `#b3231a` for contrast.
- **Three voices of type.** Display serif for names and headings; italic serif for John's voice (tagline, lead, asides); Geist for facts; Geist Mono uppercase for labels, nav and dates.
- **No metric rows, no cards grid.** Numbers live in sentences, set bold.
- **Photos are grayscale until hovered.**
- **Motion is ambient and optional:** tiles drift and arrive, folds open; all of it stops under reduced motion.
- **Never job-seeking.** Nothing asks for work; contact is "Say hi".

## Components

- `.orbit` / `.tile`: portrait ring and floating tiles, each with its own `--glow` on hover.
- `.label`: mono caps with a 44px scarlet underline on a hairline.
- `.timeline`: `.era` (scarlet mono chapter with a rule) and `.row` (140px date column, body).
- `.folds details`: Caslon summary, Geist subline, "+" that turns to "×".
- `.big-link`: the contact line in display serif.
- Road: `.hud` bar, `.card` stop tiles (14px radius, mono meta, Caslon title), scarlet pill buttons, `.drawer` rooms.
