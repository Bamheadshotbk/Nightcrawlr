# Late Night Drive Route Planner - Design Guidelines

## Design Approach

**Hybrid Approach**: Material Design foundation with automotive UI inspiration (Tesla, Waze) and dark-mode-first gaming aesthetics for Quest Mode. This app prioritizes driver safety through high-contrast, glanceable design with minimal cognitive load.

**Key Design Principles**:
- Nighttime visibility and glanceability above all
- Large, thumb-friendly touch targets (minimum 60px)
- Information hierarchy optimized for split-second comprehension
- Ambient, non-distracting visual language
- Cinematic storytelling for Quest Mode with AI-powered local lore integration

---

## Core Design Elements

### A. Typography

**Font Families**:
- Primary: Inter (Google Fonts) - exceptional legibility at small sizes
- Display/Quest: Space Grotesk - distinctive personality for storytelling
- Monospace/Stats: JetBrains Mono - speed, distance, time displays

**Type Scale**:
- Hero/Quest Titles: text-3xl to text-5xl (48-60px)
- Map Overlay Controls: text-2xl to text-3xl (32-48px) - glanceable
- Body/Settings: text-base to text-lg (16-20px)
- Stats/Secondary: text-sm to text-base (14-16px)
- Map Labels: text-xs to text-sm (12-14px)

**Weights**: Regular (400) body, Medium (500) labels, Semibold (600) buttons, Bold (700) quest titles/critical alerts

---

### B. Layout System

**Spacing Primitives**: Tailwind units of 2, 4, 6, 8, 12, 16, 20, 24

**Map Interface Layout**:
- Full viewport (100vh) map canvas with floating overlay panels
- Top status bar: h-16 to h-20 with speed/street/distance
- Bottom control sheet: slides up from bottom (collapsed h-24, expanded 60-70vh)
- Floating action buttons: 4-6 units from viewport edges
- All panels use heavy backdrop blur for nighttime readability

**Grid System**:
- Settings panels: Single column mobile, 2-column tablet+
- Saved routes library: 1 column mobile, 2-3 columns desktop
- Quest choice cards: Stacked mobile, side-by-side desktop
- Mode selection cards: Full width mobile, w-80 to w-96 desktop

---

### C. Component Library

**Top Status Bar** (always visible):
- Semi-transparent backdrop with blur
- Current speed (left, text-4xl, monospace, bold)
- Street name (center, text-xl, truncated)
- Distance remaining (right, text-2xl, monospace)
- Toggle cluster (far right): Voice navigation on/off (size 12)

**Floating Action Buttons**:
- Primary FAB (bottom-right): size 16-20, main control access
- Mode switcher cluster (bottom-left): size 14-16 each (Classic/BPM/Quest indicators)
- Music service toggle (top-right): size 12-14, shows Apple Music/Spotify connection
- Heavy shadow elevation for depth separation

**Bottom Control Sheet**:
- Drag handle indicator (rounded pill shape)
- Collapsed state: Current mode badge + now playing track info
- Expanded state: Full mode selection + route configuration
- Rounded top corners (rounded-t-3xl)
- Smooth slide animation (duration-400)

**Mode Selection Cards** (3 cards in expanded sheet):
- Card structure: Icon (size 12-16), title (text-2xl semibold), description (text-sm), feature list, "Start Drive" button (h-14)
- Classic Mode: Scenery-based routing with vibe customization
- BPM Mode: Music tempo influences route character (winding vs flowing)
- Quest Mode: Narrative-driven with AI-generated local lore choices

**Route Configuration Panel**:
- Duration selector: Segmented control (15/30/60/120 min buttons, h-12 each)
- Route type toggle: Loop vs Out-and-back (large toggle switch, h-10)
- Scenery/Vibe prompt input: Multiline textarea (min-h-32, max-h-48, glass morphism background)
  - Placeholder: "Describe your ideal late night drive... (e.g., 'misty coastal roads with ocean views' or 'mysterious winding mountain passes')"
  - Character count indicator (bottom-right, text-xs, 150 char max)
  - Helper text: "Your description shapes the route's character and scenery"
- Generate Route button (w-full, h-16, prominent)

**Quest Mode Story Interface**:
- Story overlay card (center-screen during choice points, max-w-2xl)
- AI-generated narrative text (text-lg, line-height-relaxed, p-8)
- Local lore integration callout box (border-l-4, bg-opacity-20, pl-4, italic text)
  - Example: "Local legend says this intersection was once a smuggler's crossroads in the 1920s..."
- Choice buttons: Large (h-16, w-full), stacked vertically with consequence preview
- "Continue straight" option always available (subtle, secondary style)
- Fade-in animation (duration-500)

**Fork Visualization** (Quest Mode):
- Pulsing markers on map at decision points
- Direction preview arrows with labels (text-base)
- Estimated outcome text (e.g., "Leads to lighthouse overlook" vs "Follows creek inland")

**Music Integration Widget**:
- Floating card (bottom-center or top-left, w-64 collapsed, w-80 expanded)
- Album art thumbnail (size 12-16, rounded)
- Track name + artist (text-sm, truncated, semibold)
- BPM indicator (monospace, text-2xl, highlighted in BPM mode)
- Service indicator (Apple Music/Spotify logo, size 6)
- Tap to expand: playback controls + mood analysis

**Route Stats Panel** (top of expanded sheet):
- Grid layout: 2x2 stats (mobile) or 4x1 (desktop)
- Each stat: Label (text-xs, uppercase, tracking-wide), Value (text-4xl, monospace)
- Stats: Total distance, Est. time, Avg. speed, Waypoints
- Subtle dividers between stats

**Saved Routes Library**:
- Card structure: Map thumbnail preview (aspect-video, h-32), route name (text-xl semibold), metadata row (mode badge + date + duration), quick actions (Load icon, Delete icon)
- Hover/press: entire card interactive with scale feedback (scale-105)
- Empty state: Large centered icon + "No saved routes yet" + "Start your first late night drive"

**Settings Panel** (within expanded sheet):
- Voice navigation toggle (prominent, h-10, with icon + label)
- Music service selector (radio buttons with Apple Music/Spotify logos, size 16)
- Units preference (mph/kph toggle)
- Map style selector (Standard dark, Satellite hybrid, Minimal)
- Emergency "Pull Over" button (destructive style, h-14, w-full)

**Turn Indicators** (map overlay):
- Large directional arrow (size 20, top-center when active)
- Distance to turn (text-3xl, above arrow)
- Street name preview (text-base, below arrow)
- Countdown display for approaching turns

**Alert/Confirmation Dialogs**:
- Centered card (max-w-sm, p-8)
- Icon at top (size 16, contextual: warning/success/info)
- Message (text-lg, centered, leading-relaxed)
- Button pair: Cancel (ghost) + Confirm (primary), both h-12

**Points of Interest** (Quest Mode):
- Pulsing markers for story locations
- Tap to reveal: info card with local lore snippet (text-sm, max-w-xs, backdrop-blur)
- Historical context, urban legends, natural landmarks

---

## Animations

**Minimal and purposeful**:
- Page transitions: Slide/fade (duration-300)
- Bottom sheet: Smooth slide (duration-400)
- Quest reveals: Fade-in + slight scale (duration-500)
- Button presses: Quick scale feedback (duration-150)
- Map interactions: Library defaults
- Mode switching: Cross-fade (duration-300)
- **No continuous animations while driving**

---

## Images

**Map-based application** - no hero images. All visuals are functional:

**Map Tiles**: Dark-themed base layer with subdued colors for nighttime viewing (Mapbox Dark or similar)

**Icons**: Heroicons via CDN for all UI controls, navigation, settings

**Service Logos**: Apple Music and Spotify brand assets (size 6-8 for indicators, size 16 for selection)

**Route Thumbnails**: Auto-generated map snapshots showing saved route paths (aspect-video)

**Quest Mode**: Small landmark imagery only if enhancing local lore storytelling (size 12-16, non-distracting, optional)

---

## Accessibility & Driver Safety

- **High contrast ratios**: 7:1 minimum for nighttime legibility
- **Touch targets**: 60px minimum, 72-80px for primary actions
- **Voice navigation**: Clear, calm audio cues with toggle on/off in status bar
- **Toggles for all features**: Users control voice, music integration, quest notifications
- **Keyboard navigation**: All interactive elements accessible
- **Screen reader support**: Route descriptions, turn-by-turn instructions
- **Haptic feedback**: Button presses on mobile devices
- **Emergency mode**: "Pull Over" pauses navigation, provides safe stop suggestions
- **All interactions**: Designed for split-second comprehension, minimal eye movement from road
- **Large, glanceable text**: Speed, distance, turn instructions instantly readable

**Driver Safety First**: Every UI decision prioritizes minimal distraction and maximum clarity.