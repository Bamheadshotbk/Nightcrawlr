# Nightcrawlr - Late Night Route Planner

## Overview

Nightcrawlr is a React-based web application that creates immersive late-night driving experiences by generating AI-powered scenic routes with integrated music playback and storytelling features. The app combines real-time geolocation tracking, map visualization using Mapbox, and OpenAI-powered route generation to deliver three distinct driving modes: Classic (scenic route interpretation), BPM (music-tempo-matched routing), and Quest (narrative-driven exploration with local lore).

## Recent Changes (October 27, 2025)

**Critical Bug Fixes & UX Improvements**
- Fixed settings panel scrolling issue with proper flex layout (min-h-0, overflow-hidden) and iOS momentum scrolling support
- Made status bar clickable to open control sheet (tap anywhere on the bar)
- Fixed FAB button visibility - now shows when location is available or in manual address mode
- Fixed compass/navigation controls z-index - moved to top-right and positioned below status bar (88px from top)
- Added keyboard accessibility to clickable status bar (role="button", Enter/Space key support)

**Active Route Controls**
- New ActiveRouteControls component shows route statistics, pause/resume/stop controls
- Displays route duration, distance, and type in dedicated route stats cards
- Shows quest story preview with "View Full Story" button in Quest mode
- Includes safety warning reminder when route is active
- Route tab automatically switches between planning mode and active route controls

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