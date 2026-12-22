# Kinetix Brand Theme, Design Principles & Visual Asset Guide

This document defines the visual themes, core design principles, motifs, and production specifications for **Kinetix**. Use it as the creative reference when designing **site icons** (favicons, Apple touch icons, PWA/mobile app icons), **Open Graph / social banners**, **splash screens**, and **theme illustrations**.

---

## 1. Brand Essence & Personality

- **Product Name:** `Kinetix.` (always styled with the signature accent period in wordmarks)
- **Core Tagline:** _Precision Fitness & Goal Tracking_
- **Hero Positioning:** _Train with precision. Measure every milestone._
- **Visual Personality:** Crisp, athletic, data-driven, disciplined, energetic yet calm.
- **Target Mood:** Think **modern sports telemetry instrument** meets **minimalist SaaS craft** — clean Swiss-grid typography and neutral slate surfaces punctuated by high-contrast emerald momentum accents.

---

## 2. Core Design Principles

1. **Precision Over Clutter**
   - Every visual element should feel calibrated, intentional, and mathematically aligned. Prefer clean geometry, subtle grids, and crisp `1px` borders over busy textures or decorative noise.
2. **Telemetry Clarity**
   - Kinetix celebrates measurable athletic output (BMI, BMR, TDEE, body fat %, lifting volume, 1RM, goal progress). Visual assets should subtly echo measurement—pulse waveforms, clean progress bars, calibrated gridlines, and tabular numbers.
3. **Disciplined Energy**
   - Energy comes from **focused emerald and lime highlights** against restrained neutral slate backgrounds—never chaotic multi-color rainbows. Neutral surfaces carry ~80% of the visual weight so emerald pops unmistakably.
4. **Border-First Depth**
   - Depth is created through crisp hairline borders, subtle tonal layering (`canvas → card → muted inset`), and soft ambient glows rather than heavy drop shadows or glossy 3D bevels.
5. **Dual-Theme Native (Light & Dark)**
   - Both **Daylight Studio (Light)** and **Night Telemetry (Dark)** are first-class themes. Every icon, illustration, and graphic must maintain strong silhouette legibility and WCAG AA contrast on both `#F8FAFC` (light) and `#090D16` (dark) backgrounds.

### Visual Do's & Don'ts

| Do                                                                                                    | Don't                                                                                               |
| ----------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| Use geometric shapes, clean rounded corners (`12–24px`), and sharp pulse/wave linework                | Use cliché stock-gym imagery (grungy metal textures, neon flames, stock dumbbells with lens flares) |
| Pair cool Slate neutrals with Emerald (`#059669` / `#10B981`) and subtle Lime (`#84CC16` / `#A3E635`) | Mix unrelated saturated hues (purple, orange, magenta) into brand artwork                           |
| Keep icon silhouettes bold and unmistakable even at `16 × 16 px`                                      | Add tiny unreadable text, thin 1px details, or complex gradients inside favicons/app icons          |
| Use subtle radial ambient glows (`14–18%` opacity) and faint `40px` coordinate grids                  | Use harsh neon glow streaks, heavy skeuomorphic shadows, or cluttered backgrounds                   |

---

## 3. Theme Palettes & Color Architecture

### 3.1 Theme Modes

#### Light Theme — _"Daylight Studio"_

Clean, airy, high-contrast studio look for bright environments.

| Role              | Hex       | Visual Purpose                                  |
| ----------------- | --------- | ----------------------------------------------- |
| Canvas Background | `#F8FAFC` | Primary page/artboard backdrop                  |
| Elevated Surface  | `#FFFFFF` | Cards, panels, foreground containers            |
| Muted Surface     | `#F1F5F9` | Inset telemetry strips, badges, secondary fills |
| Primary Ink       | `#0F172A` | Headlines, high-contrast graphics               |
| Secondary Ink     | `#475569` | Supporting copy, subtle labels                  |
| Hairline Border   | `#E2E8F0` | Structural gridlines and card outlines          |
| Primary Accent    | `#059669` | Brand mark fill, active highlights, CTAs        |
| Accent Deep       | `#047857` | Pressed/depth tone for emerald shapes           |
| Accent Soft       | `#ECFDF5` | Soft emerald tint tiles and light badge fills   |
| Accent Ink        | `#FFFFFF` | Foreground symbol placed on `#059669`           |
| Kinetic Highlight | `#84CC16` | Secondary lime accent for achievement & glow    |

#### Dark Theme — _"Night Telemetry"_

Sleek, low-glare athletic console aesthetic (also ideal for Open Graph banners, hero cards, and dark app icons).

| Role              | Hex / RGBA                 | Visual Purpose                                     |
| ----------------- | -------------------------- | -------------------------------------------------- |
| Canvas Background | `#090D16`                  | Deep obsidian-slate backdrop                       |
| Elevated Surface  | `#111827`                  | Cards, modals, dark showcase frames                |
| Muted Surface     | `#1E293B`                  | Secondary panels, inset stat strips                |
| Primary Ink       | `#F8FAFC`                  | Crisp white headings and key figures               |
| Secondary Ink     | `#94A3B8`                  | Supporting labels and metadata                     |
| Hairline Border   | `#1F2937`                  | Subtle gridlines and container edges               |
| Primary Accent    | `#10B981`                  | Luminous emerald brand accent                      |
| Accent Bright     | `#34D399`                  | Highlight stroke / top gradient edge               |
| Accent Soft       | `rgba(16, 185, 129, 0.14)` | Translucent emerald icon tiles & halos             |
| Accent Ink        | `#03150E`                  | High-contrast dark ink on bright `#10B981` fills   |
| Kinetic Highlight | `#A3E635`                  | Electric lime accent for completion & ambient glow |

### 3.2 Recommended Color Ratios (Theme Artwork)

- **75–80% Neutral Slate** (`#F8FAFC` / `#FFFFFF` in light; `#090D16` / `#111827` in dark)
- **15–20% Brand Emerald** (`#059669` / `#10B981`)
- **3–5% Kinetic Lime Highlight** (`#84CC16` / `#A3E635`) — reserved for peak momentum, completed states, and subtle atmospheric light.

### 3.3 Approved Brand Gradients

| Gradient Name              | Stops                                                                        | Direction                                  | Usage                                                        |
| -------------------------- | ---------------------------------------------------------------------------- | ------------------------------------------ | ------------------------------------------------------------ |
| **Emerald Momentum**       | `#059669` → `#34D399`                                                        | Left to Right (`90°`) or Diagonal (`135°`) | Progress bars, icon background sheen, active graphics        |
| **Achievement Surge**      | `#10B981` → `#A3E635`                                                        | Left to Right (`90°`)                      | Completed goals, milestone badges, peak-state visual accents |
| **Dark Showcase Surface**  | `#111827` → `#090D16`                                                        | Top-Left to Bottom-Right (`135°`)          | OG social banners, CTA cards, dark splash backdrops          |
| **Ambient Telemetry Glow** | Radial `#10B981` (18% → 0%) top-left + Radial `#A3E635` (14% → 0%) top-right | Layered radial circles                     | Hero sections, auth showcase panels, social headers          |

---

## 4. Signature Visual Motifs & Brand Mark

### 4.1 Primary Symbol — The Kinetic Pulse (`Activity`)

The Kinetix brand mark is a crisp **biometric pulse / waveform** inside a rounded-square emerald tile:

- **Geometry:** Continuous horizontal baseline → sharp upward peak → steep downward trough → return to horizontal baseline (modeled on the Lucide `Activity` glyph).
- **Stroke Style:** Rounded line caps (`stroke-linecap="round"`) and rounded line joins (`stroke-linejoin="round"`), balanced medium-bold stroke (`~10–12%` of glyph viewBox width; `2.4` on a `24 × 24` grid).
- **Container Shape:** Rounded square (`squircle` / corner radius `~28–33%` of side length, e.g., `12px` radius on a `36px` icon, `144–168px` on a `512px` icon).
- **Color Treatments:**
  - **Primary (Default):** Solid `#059669` (or subtle `#059669 → #10B981` diagonal gradient) tile with crisp `#FFFFFF` pulse stroke.
  - **Dark Icon Variant (Optional / iOS Dark Mode):** Deep `#0F172A` / `#090D16` tile with `1px` `#1F2937` rim, soft internal emerald glow, and `#10B981` → `#A3E635` luminous pulse stroke.
  - **Monochrome:** Pure `#0F172A` on light surfaces or `#F8FAFC` on dark surfaces (for watermarks, masked Safari pinned tabs, or print).

### 4.2 Wordmark Lockup (`Kinetix.`)

- **Typeface:** `Geist` Bold (`700`) — clean neo-grotesque geometric sans (fallback: `Inter` Bold).
- **Tracking:** Tight (`-0.025em`).
- **Period Accent:** Trailing `.` colored in `accent` (`#059669` light / `#10B981` dark).
- **Clear Space:** Maintain a minimum clear-space margin equal to `0.5×` the height of the icon tile on all four sides.

### 4.3 Supporting Background Motifs (for Theme Images)

- **Architectural Coordinate Grid:** Repeating `40 × 40 px` `1px` grid lines in `#E2E8F0` (light, 55% opacity) or `#1F2937` (dark, 55% opacity), gently fading toward the edges.
- **Telemetry Framing:** Minimalist glass/matte cards (`16–24px` radius, `1px` border) showing abstract sparklines, pill badges, and emerald-to-lime progress bars.
- **Typography Pairing in Graphics:** Pair bold geometric sans headlines (`Geist`) with uppercase tracked monospace eyebrows (`Geist Mono`, `+0.10em` tracking, e.g., `PRECISION FITNESS TRACKING`) and tabular numeric callouts (`24.69`, `2,759 kcal`, `13.3%`).

---

## 5. Site Icon & App Icon Creation Specifications

Use this checklist to replace the default starter `src/app/favicon.ico` and produce complete web + mobile icon packages.

### 5.1 Required Asset Inventory

| Asset                     | File Path (Next.js / Public)                | Dimensions                     | Format                           | Design Notes                                                                                                                                                                                        |
| ------------------------- | ------------------------------------------- | ------------------------------ | -------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Vector Site Icon**      | `src/app/icon.svg`                          | `32 × 32` or `64 × 64` viewBox | SVG                              | Primary crisp favicon for modern browsers; rounded square (`rx="8"` on 32px) in `#059669` + white pulse stroke                                                                                      |
| **Legacy Favicon**        | `src/app/favicon.ico`                       | Multi-size `16, 32, 48 px`     | ICO                              | Exported from simplified high-contrast pulse mark so `16px` stays sharp                                                                                                                             |
| **Apple Touch Icon**      | `src/app/apple-icon.png`                    | `180 × 180 px`                 | PNG (opaque)                     | **No transparency / no manual rounded corners** — iOS applies its own squircle mask; fill full bleed with `#059669` (or subtle emerald gradient) and keep pulse glyph within center `65%` safe area |
| **PWA / Android Icons**   | `public/icons/icon-192.png`, `icon-512.png` | `192 × 192`, `512 × 512 px`    | PNG                              | Standard rounded-square or full-bleed mark                                                                                                                                                          |
| **PWA Maskable Icon**     | `public/icons/icon-maskable-512.png`        | `512 × 512 px`                 | PNG (opaque)                     | Full-bleed background; keep pulse symbol strictly inside the center `60%` (`307 × 307 px`) circular safe zone                                                                                       |
| **iOS App Store Icon**    | Mobile project assets                       | `1024 × 1024 px`               | PNG (opaque, sRGB)               | Full-bleed emerald (`#059669 → #047857`) or dark telemetry (`#090D16` + `#10B981` pulse); no alpha channel                                                                                          |
| **Android Adaptive Icon** | Mobile project assets                       | `432 × 432 px` (`108dp` @4x)   | Foreground PNG + Background fill | Background: `#059669` (or `#090D16`); Foreground: centered pulse glyph inside `66%` safe circle                                                                                                     |

### 5.2 Small-Size Optical Adjustments (Favicon Legibility)

- At **`16 × 16 px`** and **`32 × 32 px`**, thicken the pulse stroke proportionally (`~12–14%` of canvas width) and keep slightly wider spacing between the peak and valley so anti-aliasing never blurs the center crossing.
- Never place the `Kinetix.` wordmark inside a square favicon or app icon — use **only the pulse mark**.

### 5.3 Reference SVG Blueprint (`icon.svg` Starter)

This exact vector structure matches `src/components/layout/brand-logo.tsx`:

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none">
  <defs>
    <linearGradient id="kinetix-bg" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#10B981" />
      <stop offset="100%" stop-color="#047857" />
    </linearGradient>
  </defs>
  <rect width="64" height="64" rx="18" fill="url(#kinetix-bg)" />
  <path
    d="M14 34H22.5L28 19L36 45L41.5 34H50"
    stroke="#FFFFFF"
    stroke-width="5.2"
    stroke-linecap="round"
    stroke-linejoin="round"
  />
</svg>
```

---

## 6. Theme Images, Social Cards & Marketing Graphics

### 6.1 Open Graph & Twitter/X Preview Card

- **Paths:** `src/app/opengraph-image.png` and `src/app/twitter-image.png`
- **Size:** `1200 × 630 px` (1.91:1 aspect ratio), PNG or JPG
- **Recommended Theme:** **Night Telemetry (Dark)** (`#090D16` canvas) — looks sharp in both light and dark social feeds (Slack, X, Discord, iMessage, LinkedIn).
- **Composition Blueprint:**
  - **Background:** `#090D16` with faint `40px` `#1F2937` architectural grid + soft radial `#10B981` glow behind the left headline and subtle `#A3E635` glow behind the right card.
  - **Left Column (~55%):** `Kinetix.` lockup at top-left, uppercase mono kicker `PRECISION FITNESS & GOAL TRACKING` (`#10B981`), 2-line bold headline `Train with precision. Measure every milestone.` (`#F8FAFC` with second sentence in `#10B981`), short muted subtitle (`#94A3B8`).
  - **Right Column (~45%):** Tilted or straight crisp `#111827` telemetry preview card (`24px` radius, `1px` `#1F2937` border) showing clean abstract BMI / TDEE tiles and an emerald-to-lime achieved progress bar.
  - **Safe Padding:** Keep all text and focal graphics at least `64 px` inside every edge.

### 6.2 Hero Banners, Auth Backdrops & Mobile Splash Screens

| Asset                              | Dimensions / Aspect                              | Style Direction                                                                                                                                                                                                                |
| ---------------------------------- | ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Mobile Splash Screen (Light)**   | `1284 × 2778 px` (9:19.5)                        | Solid `#F8FAFC` + faint centered radial emerald wash (`8%` opacity) + centered `Kinetix.` mark & wordmark                                                                                                                      |
| **Mobile Splash Screen (Dark)**    | `1284 × 2778 px` (9:19.5)                        | Solid `#090D16` + subtle `40px` dark grid fading outward + centered luminous pulse icon tile & white `Kinetix.` wordmark                                                                                                       |
| **Onboarding / Feature Graphics**  | `1080 × 1080 px` (1:1) or `1600 × 900 px` (16:9) | Minimal geometric vector compositions: stylized floating metric tiles, rising line-chart waveforms, emerald-to-lime progress arcs, crisp Lucide-style monoline icons inside rounded `#ECFDF5` / `rgba(16,185,129,0.14)` badges |
| **Empty State Spot Illustrations** | `320 × 240 px` (4:3)                             | Quiet monochrome slate line-art (`#94A3B8` / `#475569`) with a single emerald (`#10B981`) focal highlight                                                                                                                      |

---

## 7. Ready-to-Use Creative Prompts (Designers & Image Generation)

Use these prompt templates to generate cohesive Kinetix icons and theme artwork:

### Prompt 1 — App / Site Icon (Primary Emerald)

> Minimalist modern app icon for a precision fitness tracking app named Kinetix. A clean rounded-square tile with a smooth subtle diagonal emerald green gradient (#10B981 to #047857), centered bold geometric white biometric pulse waveform line with rounded caps and joins. Flat Swiss-inspired vector aesthetic, high contrast, ultra-clean edges, legible at small sizes, no text, no 3D bevels, no drop shadows, no realistic textures.

### Prompt 2 — App Icon (Dark Telemetry Variant)

> Minimalist dark-mode mobile app icon for a fitness telemetry app. Deep obsidian-slate background (#090D16) with a subtle hairline border (#1F2937) and a soft radial emerald ambient glow in the center. Centered bold geometric pulse wave symbol rendered in a bright emerald-to-lime gradient (#10B981 to #A3E635) with rounded line caps. Flat vector precision, ultra-clean, no text, no clutter.

### Prompt 3 — Theme Hero / Background Graphic (Dark Telemetry)

> Abstract precision athletic telemetry background artwork, 16:9 widescreen. Deep dark slate canvas (#090D16) overlaid with a very faint thin architectural coordinate grid (#1F2937) fading softly toward the edges. Subtle atmospheric radial glows in emerald green (#10B981 at low opacity) on the upper left and electric lime (#A3E635 at low opacity) on the upper right. Minimalist geometric pulse waves and translucent glassmorphic slate cards (#111827) with crisp 1px borders floating cleanly on the right side. Ultra-clean modern SaaS aesthetic, no people, no stock gym equipment, no readable text.

### Prompt 4 — Theme Hero / Background Graphic (Daylight Studio Light)

> Minimalist clean fitness telemetry background illustration, 16:9 widescreen. Crisp off-white studio canvas (#F8FAFC) with an ultra-subtle thin architectural grid (#E2E8F0) and soft pastel emerald (#ECFDF5) and faint lime (#84CC16) ambient washes. Clean white geometric cards (#FFFFFF) with hairline slate borders and smooth emerald-to-lime progress curves (#059669 to #84CC16). Calm, precise, Swiss-grid editorial tech aesthetic, plenty of negative space, no people, no text, no heavy shadows.
