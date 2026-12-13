# Movie Mind — design system

Source of truth for the UI. If CSS or components drift from this file, this file wins.

## Discovery

- **Artifact:** a consumer media-discovery app (browse, detail pages, personal library). It is a browsing tool, not a marketing page: dense rails, fast scanning, little chrome.
- **Audience:** people choosing what to watch tonight, and film nerds who want the full credits, release dates and providers.
- **Primary action:** open a title and decide (trailer, where to watch, add to watchlist).
- **Adjectives:** cinematic, precise, warm, confident, archival.
- **Essence:** *projection booth*.

## Aesthetic commitment

A projectionist's booth. Dark mode is a cinema at night: warm near-black charcoal with no blue cast, and a single tungsten-amber accent like the projector lamp. Light mode is a printed call sheet: off-white paper, warm ink, the same amber used sparingly.

**Signature move — the Slate.** Technical metadata (year, runtime, rating, certification, counts) is set in a bordered mono "slate", like a clapperboard or a film-can label. It appears on detail heroes, library stats and the error screens. The error and 404 screens sit inside a **film strip** with sprocket rows, which is always dark.

## Typography

| Role | Face | Why |
| --- | --- | --- |
| Display | Big Shoulders Display (variable) | Condensed, poster/marquee energy; carries titles at large sizes |
| Body | Hanken Grotesk (variable) | Neutral, warm grotesque with good small-size legibility |
| Slate / meta | JetBrains Mono (variable) | Tabular figures, "technical label" voice |

Scale: ratio 1.25 on a 16px base (`--text-xs` 0.8rem → `--text-5xl` 3.815rem). Display is uppercase with tight leading; mono labels are uppercase with wide tracking.

## Colour (OKLCH)

One dominant warm neutral, one accent, semantic states. The hue sits around 60–80 (warm) on purpose, staying out of the indigo band common in AI-made UIs.

| Token | Light | Dark | Role |
| --- | --- | --- | --- |
| `--canvas` | 0.982 0.003 85 | 0.165 0.006 60 | page background |
| `--surface` | 1 0 0 | 0.2 0.007 60 | cards, sidebar |
| `--raised` | 0.953 0.005 85 | 0.245 0.008 60 | hover, inputs |
| `--line` / `--line-strong` | 0.885 / 0.78 | 0.3 / 0.4 | borders |
| `--ink` / `--muted` / `--faint` | 0.22 / 0.45 / 0.54 | 0.93 / 0.74 / 0.64 | text tiers |
| `--accent` | 0.8 0.155 75 | 0.8 0.14 75 | primary action, focus, active nav |
| `--accent-ink` | 0.5 0.13 58 | 0.83 0.13 76 | accent used as text (AA on canvas) |
| `--ok` / `--danger` | green / red | lighter in dark | semantic states |

Dark mode is designed, not inverted: elevation steps up in lightness (canvas → surface → raised), text is off-white, and the accent is slightly desaturated.

## Tokens and rules

- Radii: `sm` 4px, `md` 8px. Nothing larger; posters use `sm`.
- Shadow: one approach, `--shadow-pop`, for floating layers only (palette, tooltips, dialogs). Cards use a border, never a border and a shadow together.
- Spacing: Tailwind's 4px base. Tight inside groups (gap-2/3), generous between sections (gap-10+). Page gutter is `--gutter: clamp(1rem, 4vw, 3rem)`.

## Craft decisions

- **Layout:** a collapsible sidebar on desktop (`[` toggles it; tooltips when collapsed). On mobile, a top bar plus a 5-tab bottom bar. Horizontal rails have their scroll controls in the section header, never over the posters. Detail pages use a full-bleed hero, then tabs (Overview, Cast & crew, Episodes, Videos, Images, Reviews) so long credit lists don't create dead space.
- **Components:** each interactive component covers rest, hover, active, focus-visible, disabled and loading. No native `<select>` menus: one custom `Listbox` (popover in the top layer, arrow/Home/End/typeahead keys, a ranked filter box for long lists such as regions and years) is used for every picker. Buttons are ranked primary → secondary → ghost, never coloured by meaning. Library actions collapse to icons on phones.
- **Loading / error / empty:** every query has a skeleton that matches its final layout, a typed error (`offline`, `auth`, `not-found`, `rate-limit`, `server`) with retry when retryable, and a designed empty state.
- **Motion:** ease-out, under 300ms, transform and opacity only. A route progress bar and shimmer skeletons; everything is disabled under `prefers-reduced-motion`.
- **Icons:** Hugeicons stroke set at one stroke width and size scale, replacing Remix icons.
- **Imagery:** real TMDB posters, backdrops and stills only. Missing images get a designed fallback (initials or a reel mark), never a stock placeholder.
- **Accessibility:** skip link, visible amber focus ring, native `<dialog>` for the palette, player and lightbox, labelled controls, 24px+ targets, and colour never used as the only signal.

## Slop audit

Checked against the deslop checklist; none of these tells appear:

- Inter or system as the primary face
- purple/indigo gradients
- gradient text
- glassmorphism
- blob radii
- shadow stacked on a border
- decorative glows
- bounce easing
- the hero + three feature cards template
- stock imagery

Layout check: rails, hero and tabs come from the content (a film catalogue), not from a SaaS template.

## Changelog

- **2.0.0:** projection-booth revamp: new tokens, type system, Slate signature, film-strip error and 404 screens, collapsible sidebar.
