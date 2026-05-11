# Bookd — Design System & UX Guidelines

> Design philosophy and UI implementation guide for Bookd.
> Goal: create a premium, modern bookmark workspace with strong usability, visual consistency, and restrained glassmorphism.

---

# 1. Design Philosophy

Bookd should feel:

* Calm
* Intentional
* Minimal
* Fast
* Human-designed

The UI should avoid:

* Generic AI SaaS aesthetics
* Overuse of gradients
* Excessive glow effects
* Random spacing
* Inconsistent border radii
* “Template marketplace” feel

The product should resemble:

* Linear
* Raycast
* Notion Calendar
* Arc Browser
* Readwise Reader

Rather than:

* Dribbble-only concept art
* Neon cyberpunk dashboards
* Overanimated landing pages

---

# 2. Core Visual Direction

## Style

Modern soft-glassmorphism with restrained depth.

Glass effects should:

* Enhance hierarchy
* Separate surfaces subtly
* Never reduce readability

Use:

* Soft transparency
* Low blur
* Hairline borders
* Layered surfaces

Avoid:

* Frosted blur everywhere
* Bright glows
* Heavy saturation
* Transparent text areas

---

# 3. Color System

## Base Theme

Dark neutral-first interface.

### Background

```css
#09090B
```

### Surface

```css
rgba(24, 24, 27, 0.72)
```

### Elevated Surface

```css
rgba(39, 39, 42, 0.78)
```

### Borders

```css
rgba(255,255,255,0.08)
```

### Primary Accent

```css
#8B5CF6
```

### Hover Accent

```css
#A78BFA
```

### Text Primary

```css
#FAFAFA
```

### Text Secondary

```css
#A1A1AA
```

### Destructive

```css
#EF4444
```

---

# 4. Glassmorphism Rules

Glassmorphism should be subtle and structural.

## Allowed

```css
backdrop-blur: 12px;
background: rgba(24,24,27,0.72);
border: 1px solid rgba(255,255,255,0.08);
```

## Avoid

```css
backdrop-blur: 40px;
multiple neon shadows;
high transparency;
gradient-heavy cards;
```

---

# 5. Spacing System

Uniform spacing is mandatory.

No arbitrary spacing values.

---

## Spacing Scale

| Token | Value |
| ----- | ----- |
| xs    | 4px   |
| sm    | 8px   |
| md    | 12px  |
| lg    | 16px  |
| xl    | 24px  |
| 2xl   | 32px  |
| 3xl   | 48px  |

---

## Rules

### Internal Component Padding

Use:

```txt
16px or 24px
```

### Section Gaps

Use:

```txt
24px or 32px
```

### Card Gap

Use:

```txt
12px or 16px
```

### Never

* mix random spacing
* use uneven vertical rhythm
* use inconsistent margins

The interface should feel mathematically aligned.

---

# 6. Border Radius System

Uniform radius hierarchy.

| Usage           | Radius |
| --------------- | ------ |
| Buttons         | 12px   |
| Inputs          | 14px   |
| Cards           | 20px   |
| Dialogs         | 24px   |
| Floating panels | 28px   |

Avoid:

* random radius values
* sharp corners mixed with pills
* excessive rounded-full usage

---

# 7. Typography

## Font

Use:

```txt
Inter
```

Optional:

```txt
Geist
```

---

## Typography Rules

### Headings

* Tight tracking
* Medium/Semibold
* Minimal scaling

### Body

* High readability
* Slightly muted
* Comfortable line-height

### Avoid

* giant hero text
* excessive font weights
* too many font sizes

---

# 8. Layout Philosophy

The dashboard should feel:

* centered
* balanced
* breathable

---

## Max Width

```txt
960px
```

Never stretch content edge-to-edge.

---

## Dashboard Structure

```txt
Navbar
↓
Search
↓
Add Bookmark
↓
Bookmark List
```

Every section aligned to same content width.

---

# 9. Card Design

Bookmark cards are the core interaction surface.

Each card should include:

* subtle glass background
* soft border
* hover elevation
* restrained motion

---

## Card Layout

```txt
[Favicon]  Title
           Domain

           Actions
```

Avoid:

* overcrowding
* badge spam
* excessive metadata

---

# 10. Motion Principles

Motion should communicate:

* hierarchy
* state change
* responsiveness

NOT decoration.

---

## Motion Timing

| Interaction     | Duration |
| --------------- | -------- |
| Hover           | 120ms    |
| Card enter      | 180ms    |
| Modal open      | 220ms    |
| Page transition | 250ms    |

---

## Easing

Use:

```txt
ease-out
```

Avoid:

* bounce everywhere
* elastic effects
* long cinematic transitions

---

# 11. Hover States

Hover states should be subtle.

Allowed:

* slight background shift
* tiny border brighten
* soft translateY(-1px)

Avoid:

* large scaling
* strong glow
* dramatic transforms

---

# 12. Shadows

Shadows should be soft and layered.

Example:

```css
box-shadow:
0 1px 1px rgba(0,0,0,0.2),
0 8px 24px rgba(0,0,0,0.28);
```

Avoid:

* harsh shadows
* colorful shadows
* giant floating cards

---

# 13. Input Design

Inputs should feel:

* premium
* calm
* spacious

Use:

* taller inputs
* soft inner padding
* muted backgrounds

Focus state:

* subtle violet ring
* no browser outline

---

# 14. Button Philosophy

Primary buttons:

* solid violet
* medium weight
* soft hover lift

Secondary buttons:

* transparent glass surface
* subtle border

Avoid:

* giant CTA buttons
* gradient buttons
* glowing buttons

---

# 15. Empty State UX

Empty states should feel intentional.

Include:

* tasteful illustration/icon
* concise message
* single CTA

Avoid:

* overly playful illustrations
* large paragraphs
* generic stock empty states

---

# 16. Search UX

Search should feel instant.

Features:

* keyboard shortcut (`Cmd + K`)
* debounced filtering
* immediate visual feedback

Search bar should remain:

* sticky
* accessible
* visible

---

# 17. Mobile UX

Mobile experience should not feel like:
“desktop compressed into mobile.”

---

## Mobile Rules

### Use:

* larger touch targets
* stacked layouts
* simplified spacing

### Avoid:

* tiny buttons
* horizontal scrolling
* dense card layouts

---

# 18. Accessibility

All interactive elements must include:

* visible focus states
* keyboard navigation
* sufficient contrast
* semantic labels

Glass effects must NEVER reduce readability.

---

# 19. Avoiding the “Vibecoded” Look

Bookd should not look AI-generated.

Avoid:

* random gradients
* floating blobs
* excessive animations
* giant hero sections
* startup-template visuals
* overdesigned metrics dashboards

Instead prioritize:

* spacing consistency
* visual restraint
* strong hierarchy
* readable typography
* intentional motion

---

# 20. Inspiration References

Primary inspiration:

* Linear
* Raycast
* Arc Browser
* Readwise Reader
* Vercel dashboard

Secondary inspiration:

* Notion Calendar
* Dropbox Dash
* Perplexity AI UI

---

# 21. Final UX Goal

The ideal reaction from users should be:

> “This feels polished, fast, and intentionally designed.”

Not:

> “This looks like an AI-generated Tailwind template.”

The interface should communicate:

* engineering maturity
* product thinking
* attention to detail
* restraint
* usability first
