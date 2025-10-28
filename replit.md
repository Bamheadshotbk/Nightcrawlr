# Nightcrawlr - Late Night Route Planner

## Overview

Nightcrawlr is a React-based web application that creates immersive late-night driving experiences by generating AI-powered scenic routes with integrated music playback and storytelling features. The app combines real-time geolocation tracking, map visualization using Mapbox, and OpenAI-powered route generation to deliver three distinct driving modes: Classic (scenic route interpretation), BPM (music-tempo-matched routing), and Quest (narrative-driven exploration with local lore).

## Recent Changes (October 28, 2025)

**Mobile Release Optimizations**
- **Road preference moved to per-route setting**: Moved from global Settings panel to Route Config panel for per-route customization
- **Enhanced backroads routing**: Now excludes both motorways AND trunk roads (major arterials), uses 1.3x radius multiplier to escape urban areas faster, and different distance multipliers for backroads vs balanced mode (1.0-1.8x vs 0.8-1.6x)
- **Auto-save with status indicator**: Routes automatically saved on generation; BottomInfoBar shows "Saved" status indicator for confirmation
- **Spotify account linking**: Added connection button in Settings panel directing users to Replit Connections
- **Improved BPM mode UI**: Shows now-playing track info when connected, or connection prompt when not
- **FAB button fix**: Now properly hidden during active navigation and visible when route planning
- **Mobile-ready**: All features tested and optimized for iPhone navigation experience

**Mobile-First Navigation UI Redesign**
- Complete redesign of navigation experience inspired by Google Maps and Waze
- **TopInstructionBar**: Fixed position below status bar showing current turn instruction and distance
  - Large, readable text optimized for driving (text-lg to text-2xl)
  - Tappable to expand full-screen directions overlay
  - Displays all navigation steps with current step highlighted
  - Positioned at top-24 with z-index 80
- **BottomInfoBar**: Fixed position at bottom showing stats and controls
  - 3-column grid: Distance, Time remaining, ETA (formatted as clock time)
  - Integrated music display (track name, artist, BPM)
  - Quest mode story preview when applicable
  - Large "End Route" button (h-12 on mobile, h-14 on desktop)
  - Safe area padding for notched devices (pb-safe)
- **Removed clickable status bar** - now only shows speed, street, and controls (not clickable)
- **FAB button remains accessible** - plus button at bottom-right always available to open control sheet
- **ControlSheet simplified** - no longer shows NavigationPanel; navigation UI lives outside sheet
- All touch targets optimized for mobile (minimum h-12, large text)
- Tested successfully on iPhone 13 Pro viewport (390x844)

## Recent Changes (October 27, 2025)

**Road Preference Feature**
- Added roadPreference setting with two options: 'balanced' (main roads, default) and 'backroads' (scenic routes avoiding motorways)
- New UI control in Settings panel with two radio buttons: Main Roads and Scenic Backroads
- Backend integration with Mapbox Directions API:
  - Main Roads: Default Mapbox routing (fastest route, uses highways when efficient)
  - Scenic Backroads: Uses exclude=motorway parameter to avoid highways for a more relaxed drive
- Applied to all route generation modes (Classic, BPM, Quest) and both loop and point-to-point routes

**Navigation Panel & Music Widget Integration**
- MusicWidget now automatically hides when a route is active (conditionally rendered based on activeRoute state)
- Music display integrated into NavigationPanel showing current track info during navigation
- Fixed UI conflict where both widgets were showing simultaneously

**Loop Route Improvements**
- Upgraded from 3 to 4 evenly-spaced waypoints around circular path to reduce route doubling back
- Waypoints placed at 0°, 90°, 180°, 270° angles for better route distribution
- Applied road preference (exclude motorway) to loop route generation for more scenic options

**Turn-by-Turn Navigation Enhancement**
- Implemented Mapbox Directions API with turn-by-turn navigation (`steps=true`, `banner_instructions=true`, `voice_instructions=true`)
- New NavigationPanel component replaces ActiveRouteControls with comprehensive navigation UI
- Current maneuver display showing instruction and distance to next turn
- Expandable directions list showing all remaining navigation steps
- Real-time position tracking to determine current step based on GPS location
- Time remaining and distance stats (total, remaining, ETA) using Mapbox's estimated duration
- Integrated music display within navigation panel (track name, artist, BPM)
- Distance formatting supports imperial units (miles/feet)
- Navigation steps stored in routeData JSONB field for all route modes

**Real Driving Routes with Mapbox**
- Routes now follow actual roads using Mapbox Directions API
- Loop routes use retry logic with multiple distance multipliers (1.2x-2.0x) to approximate target duration
- Point-to-point routes generated directly between start and end addresses
- Mapbox's estimated duration replaces fixed 60 mph calculation for more accurate ETAs
- Route generation accounts for road network efficiency and real-world routing

**Critical Bug Fixes & UX Improvements**
- Fixed settings panel scrolling issue with proper flex layout (min-h-0, overflow-hidden) and iOS momentum scrolling support
- Made status bar clickable to open control sheet (tap anywhere on the bar)
- Fixed FAB button visibility - now shows when location is available or in manual address mode
- Fixed compass/navigation controls positioning - moved to 180px from top (120px mobile) to prevent overlap
- Fixed location marker z-index (set to 10) so it doesn't show through settings panel
- Added keyboard accessibility to clickable status bar (role="button", Enter/Space key support)

**UI Simplification & Resolution Optimization**
- Simplified control sheet to use only drag handle (removed close button and floating reopen button)
- Optimized sheet height to 60vh mobile / 70vh desktop for better content accessibility across all resolutions
- Removed bottom padding to maximize usable space within the sheet
- Control sheet now works seamlessly on PC, mobile, and any resolution

**Manual Address Entry Feature**
- Added dual-option welcome screen: users can choose "Use My Location" or "Enter an Address"
- Implemented Mapbox Geocoding API integration for address-to-coordinate conversion
- Support for both loop routes and point-to-point (out-and-back) routes with manual addresses
- Validation ensures destination address is provided for out-and-back routes
- Removed redundant address toggle from route config (mode is set at welcome screen)

**Route Type Selection Enhancement**
- Changed from toggle switch to two side-by-side buttons for route type selection
- "Loop Route" and "Out & Back" buttons with icons and clear descriptions
- More intuitive and easier to understand at a glance

**UI Improvements**
- Added visual location marker (pin) on the map showing user's current position
- Welcome screen now offers manual address option as alternative to location permission
- MapView only renders after user interaction to prevent WebGL errors in testing environments
- Subtle scrollbar that only appears on hover for cleaner UI

**Branding**
- Updated app name from "Night Drive" to "Nightcrawlr" throughout the application

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Build System**
- React 18 with TypeScript for type-safe component development
- Vite as the build tool and development server with hot module replacement
- Wouter for lightweight client-side routing
- TanStack Query (React Query) for server state management and data fetching

**UI Component System**
- shadcn/ui component library built on Radix UI primitives
- Tailwind CSS for utility-first styling with custom design tokens
- Dark-mode-first theme system with custom CSS variables for colors
- Responsive design with mobile-first breakpoints

**Design Rationale**: The combination of shadcn/ui and Radix provides accessible, customizable components while maintaining a consistent automotive-inspired dark theme optimized for nighttime driving visibility.

### Backend Architecture

**Server Framework**
- Express.js server with TypeScript
- Custom middleware for request logging and JSON response capture
- Session-based architecture (connect-pg-simple for session storage)

**API Structure**
- RESTful endpoints organized by feature domain:
  - `/api/settings` - User preferences management
  - `/api/routes` - Saved route CRUD operations
  - `/api/music/now-playing` - Real-time music integration
  - `/api/generate-route` - AI-powered route generation

**Data Layer**
- In-memory storage implementation (MemStorage) with interface-based design
- Prepared for PostgreSQL migration via Drizzle ORM schema definitions
- Database schema includes routes, settings, and user preferences tables

**Design Rationale**: The interface-based storage pattern allows swapping from in-memory to PostgreSQL without API changes. Express was chosen for its simplicity and middleware ecosystem compatibility.

### Data Storage

**Current Implementation**
- In-memory Map-based storage for development
- UUID-based primary keys for all entities
- JSONB fields for flexible route data and music context storage

**Database Schema Design** (prepared for PostgreSQL via Drizzle):
- `routes` table: Stores saved drives with GeoJSON route data, AI interpretations, quest narratives, and music context
- `settings` table: User preferences including voice navigation, music service selection, units, and map style

**Design Rationale**: JSONB fields enable storing complex route geometries and music metadata without rigid schema constraints, essential for AI-generated content and third-party API responses.

### External Dependencies

**Mapping & Geolocation**
- Mapbox GL JS v3.0.1 for interactive map rendering
- Browser Geolocation API for real-time position and speed tracking
- Mapbox Geocoding API for reverse geocoding (street name display)
- Custom map styles: dark, satellite, and minimal themes

**AI & Route Generation**
- OpenAI API (GPT-5 model) for:
  - Natural language route description interpretation
  - Quest mode story generation with local history/legends
  - Route preference analysis (road types, scenery, characteristics)

**Music Integration**
- Spotify Web API SDK (@spotify/web-api-ts-sdk v1.2.0)
- Replit Connectors for OAuth authentication and token management
- Real-time "now playing" track information with BPM analysis
- Support architecture for Apple Music (prepared but not implemented)

**Design Rationale**: 
- Mapbox provides superior nighttime map styling and performance compared to alternatives
- OpenAI GPT-5 enables natural language understanding for scenic descriptions and creative storytelling
- Replit Connectors simplify OAuth flows for music services without managing client secrets

**External Service Integration Pattern**
- Uncachable client pattern for Spotify (fresh tokens on each request)
- Environment-based configuration for API keys and database URLs
- Connector-based authentication using Replit's identity tokens

**Font Services**
- Google Fonts CDN:
  - Inter (primary UI font)
  - Space Grotesk (quest mode/display)
  - JetBrains Mono (stats/speed display)