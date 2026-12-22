---
name: "QuantVista AI"
description: "Light-first institutional financial intelligence workstation combining Bloomberg-level information density with restrained, precision-engineered clarity."
---

## Overview

QuantVista AI is an institutional financial intelligence and quantitative research workstation built for financial researchers, quantitative analysts, and corporate intelligence investigators. The visual language balances Bloomberg-grade information density with modern Apple-like visual refinement: crisp neutral surfaces, hairline structural borders, tabular numerical precision, and restrained cobalt-blue accents.

The interface is strictly light-first, calm, and technical. It avoids neon hues, decorative gradients, glassmorphism, oversized marketing typography, and generic AI chrome. Every surface earns its space by presenting live market telemetry, source-backed evidence, or quantitative controls with zero visual noise.

## Colors

The palette anchors on a cool-warm off-white canvas (`#F7F8FA`) and pure white data cards (`#FFFFFF`), separated by crisp `#E5E9F0` hairline borders. Primary ink (`#172033`) and muted slate secondary ink (`#667085`) establish clear hierarchy without harshness. Institutional cobalt (`#315EAD`) marks active navigation, primary actions, and selected chart series, while restrained forest green (`#15803D`) and crimson (`#B91C1C`) are reserved strictly for positive and negative market deltas or risk alerts.

```yaml
colors:
  primary: "#315EAD"
  on-primary: "#FFFFFF"
  primary-container: "#EDF0FF"
  on-primary-container: "#001A42"
  secondary: "#384665"
  on-secondary: "#FFFFFF"
  secondary-container: "#EAEEF5"
  on-secondary-container: "#172033"
  background: "#F7F8FA"
  on-background: "#172033"
  surface: "#FFFFFF"
  on-surface: "#172033"
  surface-container-low: "#F7F8FA"
  surface-container: "#F1F3F7"
  surface-container-high: "#EAEEF5"
  on-surface-variant: "#667085"
  outline: "#CBD5E1"
  outline-variant: "#E5E9F0"
  positive: "#15803D"
  on-positive: "#FFFFFF"
  positive-container: "#ECFDF3"
  on-positive-container: "#003916"
  negative: "#B91C1C"
  on-negative: "#FFFFFF"
  negative-container: "#FEF2F2"
  on-negative-container: "#690005"
  warning: "#B45309"
  on-warning: "#FFFFFF"
  warning-container: "#FFFBEB"
  on-warning-container: "#4D2700"
```

## Typography

**Inter** serves as both the interface headline and body workhorse for its clean geometric proportions, open apertures, and native tabular figure support. **Fragment Mono** is reserved for ticker symbols, contract codes, ISINs, timestamps, and quantitative parameters where strict character alignment is essential. All financial figures, percentages, and table columns must apply `tabular-nums`.

```yaml
typography:
  headline-lg:
    fontFamily: "Inter"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 32px
    letterSpacing: -0.4px
  headline-md:
    fontFamily: "Inter"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: -0.25px
  title-md:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: -0.1px
  title-sm:
    fontFamily: "Inter"
    fontSize: 13px
    fontWeight: 600
    lineHeight: 18px
    letterSpacing: 0px
  body-md:
    fontFamily: "Inter"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.1px
  label-sm:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 14px
    letterSpacing: 0.2px
  metric-lg:
    fontFamily: "Inter"
    fontSize: 22px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: -0.3px
    fontFeature: "tnum"
  mono-sm:
    fontFamily: "Fragment Mono"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 16px
    letterSpacing: 0px
```

## Layout & Spacing

The workstation uses a persistent, collapsible left navigation rail (`240px` expanded, `64px` collapsed) paired with a fixed-height `52px` top utility bar and a fluid 12-column analytical canvas. A `4px` base grid drives compact terminal density: `12px` and `16px` gutters separate dense data cards and tables, while `20px` and `24px` margins frame the main workspace. On tablet and mobile viewports, the left sidebar collapses into a slide-over drawer and multi-column grids stack cleanly to single-column scrollable panels.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 12px
  gutter-lg: 16px
  gutter-xl: 24px
  page-margin: 20px
```

## Elevation & Depth

Hierarchy is established primarily through tonal contrast (`#F7F8FA` workspace ground vs. `#FFFFFF` card surfaces) and crisp `1px` hairline borders (`#E5E9F0`). Shadows are kept ultra-subtle and used sparingly only on elevated overlays, command palettes, and dropdown menus (`0 4px 12px rgba(23, 32, 51, 0.06)`). Heavy drop shadows and backdrop blurs are prohibited.

## Shapes

Corner radii are crisp and technical, avoiding pill-shaped or overly rounded SaaS cards. Primary workspace cards and panels use `6px` (`DEFAULT`), inputs and buttons use `4px` (`sm`), and status tags use `4px` or `9999px` (`full`) only for compact session indicators.

```yaml
rounded:
  sm: 4px
  DEFAULT: 6px
  md: 8px
  lg: 10px
  full: 9999px
```

## Motion & Micro-interaction

Motion is immediate, mechanical, and restrained. Hover and active state transitions resolve within `100ms`, while sidebar collapse and drawer reveals animate smoothly over `180ms` using `transform` and `opacity` only. Continuous looping animations, pulsing live-market dots, and decorative motion are strictly avoided.

```yaml
motion:
  state-change:
    duration: 100ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 180ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 140ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone of voice:** Objective, precise, and institutional. State facts, units, and timestamps directly; avoid marketing superlatives, promotional copy, or conversational filler.
- **Capitalisation:** Sentence case for headings, buttons, and table headers; uppercase tracked labels (`11px`) only for compact sidebar section dividers.
- **Terminology:** Use standard institutional finance and OSINT terms (`NAV`, `YTM`, `VaR`, `UBO`, `Bps`, `Illustrative Data`). Never include subscription tiers, upgrade prompts, or paywall language.
- **Numbers, dates, and units:** Always render figures with `tabular-nums`, explicit currency/unit suffixes, signed percentage deltas (`+1.24%`, `-0.42%`), and UTC or exchange-local timestamps.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Table** → `@components/table.html` — `table-standard`, `table-interactive`, `table-selectable`
- **Tabs** → `@components/tabs.html` — `tabs-horizontal`, `tabs-with-icon`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
