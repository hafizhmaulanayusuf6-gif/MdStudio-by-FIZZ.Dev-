# Design System: MdStudio v2 (by FiZZ.DEV)

## 1. Visual Theme & Atmosphere
A Figma/Framer-inspired, 3-zone developer tool workspace built for crafting non-generic GitHub Profile READMEs. Balanced density (6/10), locked viewport height on desktop (`100dvh`) with independent scrolling for the inspector and preview canvas so no empty sidebar gaps appear. Supports both **Warm Light Studio** and **Crisp Dark Studio** modes independently from the GitHub Dark/Light preview toggle.

## 2. Color Palette & Roles (WCAG AA Verified)
### Warm Light Studio (`data-studio-theme="light"`)
- **Canvas Backdrop** (`#F2F3F5`) : Studio canvas with subtle `#D5D8DF` structural dot register
- **Rail Surface** (`#FAFAFA`) : 64px vertical icon rail
- **Panel Surface** (`#FFFFFF`) : Top bar, sticky inspector, and modal dialogs
- **Control Fill** (`#F6F7F9`) : Inputs, segmented controls, secondary buttons
- **Hairline Border** (`#E2E5EB`) : 1px structural dividers (`#CBD0DB` on hover/strong)
- **Primary Ink** (`#111827`) : Headings, labels, active controls (17.7:1 on `#FFFFFF`)
- **Secondary Ink** (`#5B6370`) : Helper text and inactive labels (5.9:1 on `#FFFFFF`)
- **FiZZ Ember Accent** (`#C2410C` fill with `#FFFFFF` text = 5.18:1; hover `#9A3412`)

### Crisp Dark Studio (`data-studio-theme="dark"`)
- **Canvas Backdrop** (`#0A0B0E`) : Off-black canvas (never `#000000`) with `#1E222B` subtle dot register
- **Rail Surface** (`#0F1116`) : 64px vertical icon rail
- **Panel Surface** (`#12141A`) : Top bar, sticky inspector, and modal dialogs
- **Control Fill** (`#191C24`) : Inputs, segmented controls, secondary buttons
- **Hairline Border** (`#242834`) : 1px structural dividers (`#343A4A` on hover/strong)
- **Primary Ink** (`#F3F4F6`) : Headings, labels, active controls (16.5:1 on `#12141A`)
- **Secondary Ink** (`#9CA3AF`) : Helper text and inactive labels (7.25:1 on `#12141A`)
- **FiZZ Ember Accent** (`#C2410C` fill with `#FFFFFF` text = 5.18:1; `#FB923C` text on `#12141A` = 8.13:1)

## 3. Typography Rules
- **UI Sans:** `Plus Jakarta Sans`, system sans fallback. Clear hierarchy by weight and contrast.
- **Monospace:** `JetBrains Mono`, monospace fallback for Markdown output, hex values, handles, and YAML.
- **Banned:** `Inter`, generic serif fonts, ALL-CAPS tracked-out marketing eyebrows, em dashes in UI copy.

## 4. Component Stylings
- **Buttons:** Flat fills with crisp 1px borders, `active:translate-y-px` tactile feedback, no outer neon glow. Minimum 40px-44px tap targets on mobile.
- **Inputs & Forms:** Visible `<label>` above every field, concise helper or inline error below, high-contrast `:focus-visible` ring.
- **Visual Preset Cards:** 5 README template cards with embedded schematic SVG mini-previews showing real layout differences.
- **Hero Profile Card:** Editorial `Top Fade` and `Side Split` vector/raster card inspired by modern portfolio headers, supporting client-side compressed Avatar + Cover photo uploads and 2x Retina PNG / SVG export.

## 5. Layout Principles
- **Desktop (`>= 1024px`):** Fixed 52px top bar + locked `calc(100dvh - 52px)` 3-zone grid: 64px Icon Rail + 380px Inspector + fluid Preview Canvas (each scrolls independently).
- **Tablet (`768px - 1023px`) & Mobile (`< 768px`):** Clean single-column Editor / Preview switcher, horizontal scrollable tool rail with 44px tap targets, zero horizontal overflow.

## 6. Anti-Patterns (Banned)
- No emojis in app chrome or buttons (custom crisp SVG icons only).
- No `Inter`, no pure `#000000`, no neon glows, no purple/blue AI gradients.
- No dead buttons, no fake statistics, no em dashes in copy.
