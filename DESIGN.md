# Design System: MdStudio (by FiZZ.DEV)

## 1. Visual Theme & Atmosphere
A focused, Swiss-precision dark studio workspace built for developers crafting GitHub Profile READMEs. Balanced density (6/10), crisp hairline borders over heavy shadows, restrained micro-motion (150ms to 200ms), and high legibility across both desktop split-screen and mobile stacked layouts. The interface stays neutral and quiet so the user's live GitHub README preview remains the visual centerpiece.

## 2. Color Palette & Roles
- **Studio Canvas** (`#0C0D10`) : Primary viewport backdrop, never pure black (`#000000`)
- **Panel Surface** (`#13151B`) : Top bar, editor panel, and modal containers
- **Control Surface** (`#1A1D25`) : Inputs, selects, secondary buttons, and inactive tabs
- **Hairline Border** (`#262A34`) : 1px structural dividers and control outlines
- **Primary Ink** (`#F3F4F6`) : Primary headings, labels, and active controls
- **Secondary Ink** (`#9CA3AF`) : Helper text, metadata, and inactive tab labels
- **FiZZ Ember Accent** (`#D94E07` fill with `#FFFFFF` text, `#FB923C` text on dark surfaces) : Single brand accent for primary CTAs, active tab underlines, and keyboard focus rings

## 3. Typography Rules
- **UI Sans:** `Plus Jakarta Sans`, system sans fallback. Clean geometric readability for Indonesian and English interface copy.
- **Monospace:** `JetBrains Mono`, monospace fallback. Reserved for Markdown output, hex color readouts, GitHub handles, and YAML workflow snippets.
- **Banned:** `Inter`, generic serif fonts, ALL-CAPS tracked-out marketing eyebrows.

## 4. Component Stylings
- **Buttons:** Flat fills with crisp 1px borders. Primary uses `#D94E07` with `#FFFFFF` text (WCAG AA contrast >= 4.5:1), tactile `active:translate-y-px` feedback, no outer neon glow. Minimum 40px to 44px touch target on mobile.
- **Inputs & Textareas:** Visible `<label>` above every field, concise helper or inline error directly below, `#FB923C` focus-visible ring.
- **Panels:** Divided by 1px `#262A34` lines instead of floating nested shadow boxes.
- **States:** Explicit loading, empty, and inline error states for GitHub API fetches, JSON imports, and empty search results.

## 5. Layout Principles
- Desktop (`>= 1024px`): Fixed 56px top bar + full-height split workspace (`440px` editor sidebar on the left, fluid live GitHub preview and raw Markdown pane on the right) using `min-h-[100dvh]`.
- Mobile (`< 1024px`): Collapses cleanly to a single column with a top Edit / Preview switcher and zero horizontal page overflow.

## 6. Motion & Interaction
- Crisp `150ms` transitions for tab switches, button states, and modal entrance using `opacity` and `transform` only.
- Respects `prefers-reduced-motion: reduce`.
- Every modal closes on `Escape` and backdrop click; every interactive element shows `cursor: pointer` and a visible focus ring.

## 7. Anti-Patterns (Banned)
- No emojis in app chrome or buttons (custom crisp SVG icons only).
- No `Inter` font, no pure `#000000`, no purple/blue AI gradients, no neon glows.
- No em dash characters in UI copy.
- No fabricated metrics, testimonials, or dead controls.
