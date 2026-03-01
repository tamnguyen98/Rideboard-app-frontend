# RideBoard UI Design System

## Design Philosophy

RideBoard is performance-driven, minimal, and modern.

Primary identity:
- Dark-mode dominant
- Sharp hierarchy
- Strong contrast
- Clean structure
- Controlled neon personality

Green = Action  
Purple = Premium emphasis  
Gold = Reputation  
Amber = Warning  
Red = Error  

Glow is used sparingly and intentionally.

---

# Theme Architecture

All colors and effects MUST be defined as theme tokens.

No hardcoded hex values.
No inline shadow values inside components.
No pill shaped unless we're saving space.

Supported Themes:

1. Performance Dark (default)
   - Neon green primary
   - Purple secondary
   - Subtle CTA glow enabled

2. Classic Warm (future toggle)
   - Orange-based primary
   - No glow
   - Fully flat modern

Switching themes must only change token values.
Layout must remain identical.

---

# Color System (Performance Dark)

## Background Layers

- background.base: #0E0E11
- background.elevated: #16161C
- background.card: #1C1C23
- border.subtle: rgba(255,255,255,0.06)

---

## Primary (Action)

- primary.base: #39FF14
- primary.pressed: #2BE80F
- primary.textOn: #000000

Used for:
- Primary CTA buttons
- Active bottom nav indicator
- Confirm actions

---

## Secondary (Premium Emphasis)

- secondary.base: #8B5CF6
- secondary.pressed: #7C3AED
- secondary.tint: rgba(139,92,246,0.15)

Used for:
- Section accents
- Notification badges
- Highlight indicators

---

## Warning

- warning.base: #F59E0B

---

## Error

- error.base: #EF4444

---

## Reputation / Achievement

- gold.base: #FACC15

Used for:
- Host rating stars

---

# Glow System (Performance Dark Only)

Glow is ONLY applied to Primary CTA buttons.

It must be:
- Subtle
- Static
- Non-animated
- Low opacity
- Soft blur

Glow token example:

- primary.glow: rgba(57,255,20,0.25)

### Glow Intensity
- Blur Radius: 12px
- Spread: 0px (Static shadow)
- Opacity: 100% of the token alpha (0.25)
- Context: Exclusively for `Performance Dark` + `PrimaryButton`.

---

# Layout Components

### Gradient Definitions
- **Title Overlays**: `['transparent', 'rgba(14, 14, 17, 0.9)']` at 50% height.
- **Hero Overlays**: `['transparent', 'rgba(14, 14, 17, 0.95)']` at 60% height.
- Purpose: Ensures text legibility over diverse user-provided images.

### Information "Islands"
- **Radius**: 20px (matches `radius.hero`)
- **Background**: `background.elevated` (#16161C)
- **Spacing**: 16px default `gap` or `margin` between islands.
- **Border**: 1px `border.subtle` (optional for extra definition).

Rules:
- Pressed state:
- Slight background darken
- Glow intensity reduced slightly

---

# Flat Modern Enforcement

RideBoard is flat modern by default.

Strict rules:
- No animated gradients
- No heavy shadows
- No inner shadows
- No glass blur
- No pulsing neon
- No bounce animations

Visual hierarchy must come from:
- Spacing
- Typography
- Contrast
- Size

Not from visual effects.

---

# Typography System

Use a clean modern sans-serif (e.g., Inter, SF Pro).

## Scale

| Role | Size | Weight |
|------|------|--------|
| Display | 28–32 | Bold |
| Title | 22–24 | Bold |
| Section Header | 18–20 | Semi-bold |
| Body | 14–16 | Regular |
| Small / Meta | 12–13 | Medium |

Rules:
- Do not mix more than 3 font sizes inside a single card
- Metadata must use muted color
- Headers may use slight letter spacing

---

# Spacing System

Base unit: 4px

Allowed increments:
- 4
- 8
- 12
- 16
- 20
- 24
- 32
- 40

No arbitrary spacing values.

---

## Layout Spacing

### Screen Padding
- Horizontal: 16–20px
- Vertical section gap: 32px

### Cards
- Internal padding: 16px
- Gap between stacked cards: 16–20px

### Form Fields
- Vertical spacing: 16px

---

# Layout Grid System

Mobile-first.

Rules:
- Cards never touch screen edges
- Avoid nested card-in-card layouts
- No more than two stacked accent elements in one viewport
- Sticky bottom elements must respect safe area insets

---

# Radius System

- Small controls: 12px
- Buttons: 14px
- Cards: 16px
- Hero containers: 20px

Avoid excessive rounding.

---

# Elevation System

Subtle only.

Card shadow:
- Y offset: 2px
- Blur: 8px
- Opacity: 10–15%

Primary buttons:
- No shadow (glow handles emphasis in Performance Dark)
- Flat in Classic Warm theme

Modals:
- Slightly stronger shadow than cards
- No glow

---

# Core Components

## Primary CTA Button

- Background: primary.base
- Text: primary.textOn
- Radius: 14px
- Height: 48–52px
- Full width in forms
- Glow (Performance Dark only)

Used for:
- Create Ride
- I’m In
- Submit Rating
- Confirm

---

## Secondary Button

- Transparent
- 1px subtle border
- White text
- No glow

---

## Badge

- Rounded rectangle
- Small padding
- Purple for emphasis
- Gold for rating

---

## Avatar

- Circular
- Provider image OR generated initials
- Subtle border only
- No glow

---

# Screen-Level Guidelines

## Feed

- Sections:
  - Happening Now
  - Upcoming Rides
- Purple accent divider optional
- Primary actions use green
- Bottom nav active tab = green

---

## RideEvent Detail

- Hero image container (radius 20px)
- Title overlay with dark gradient
- Host rating stars (gold)
- Map preview card
- Sticky bottom CTA section

---

## Create RideEvent

- Scrollable form
- Fixed bottom primary CTA
- No image upload UI in MVP

---

# Accessibility Rules

- WCAG AA contrast minimum
- Do not rely on color alone for meaning
- Minimum tap target 44x44px
- Glow must not reduce text contrast

---

# Event Category System

## EventCategory Enum

```ts
export enum EventCategory {
    Ride = 0,   // Default
    Social = 1,
}
```

## Category Badge Spec

| Category | Variant            | Background Token         | Text Token             | Shape |
|----------|--------------------|--------------------------|------------------------|-------|
| Ride     | `category-ride`    | `secondary.tint` (purple)| `secondary.base`       | Pill  |
| Social   | `category-social`  | `orange.tint`            | `orange.base`          | Pill  |

**DESIGN EXCEPTION: Pill Badge Shape** — Category badges intentionally use `borderRadius: 999` (pill) to visually distinguish them from standard rectangular status badges. This is the only exception to the default `borderRadius: 6` rule for Badge components.

**NO GLOW** on badges of any kind. Glow exceptions exist only for `PrimaryButton` and secondary action elements in Performance Dark theme.

## Orange Token

Added to both themes to represent the Social category consistently (aligned with Classic Warm primary):

```ts
orange: {
    base: '#FF6B35',
    tint: 'rgba(255, 107, 53, 0.15)',
}
```

## Category Display Rules

### RideEventCard
- Category badge appears in a horizontal **badge row** above host info
- Rendered as pill-shaped `category-ride` or `category-social` variant
- RSVP ack badge (if applicable) appears to the right in the same row

### RideEventDetailScreen
- Hero section: `[Category Badge] [Status Badge]` on same row above title
- 3 Timing Islands always rendered — Island 2 is contextual:
  - **Ride**: Shows Kickoff (KSU) time
  - **Social**: Shows End Time (Kickoff is not applicable)
- Placeholder icon: `bicycle` for Ride, `people` for Social

### RideEventForm (Create/Edit)
- Segmented control: Ride (left) | Social (right) — mutually exclusive
- Ride selected: Meetup + Kickoff + End Time pickers shown
- Social selected: Kickoff Time picker hidden (sends `kickoffTimeUtc: null` to API)

## Feed Category Filter (Floating Chip Group)

A floating pill-shaped chip group positioned **above the bottom nav bar** via `position: absolute`. It does NOT live inside the FlatList to avoid layout conflicts.

| Chip      | Filter             | Active Color               |
|-----------|--------------------|----------------------------|
| All       | `null` (no filter) | `primary.base` background  |
| Rides     | `EventCategory.Ride`  | `secondary.tint` background / `secondary.base` text |
| Social    | `EventCategory.Social` | `orange.tint` background / `orange.base` text |

Selection is mutually exclusive. Selecting a chip triggers refetch via QueryKey change.

---

# Future Extensions

- Classic Warm theme toggle
- Skill tag display
- Image uploads
- Map-based radius search
