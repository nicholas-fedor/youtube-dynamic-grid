# Changelog

All notable changes to the YouTube Dynamic Video Grid project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.5] - 2026-12-21

### Fixed

- Tiny thumbnails in narrow windows, caused by always showing at least three videos per row
- Extra empty space above the first row of videos
- Video count calculated from 10px spacing and a 40px margin instead of the 16px spacing on the page

### Changed

- Minimum videos per row lowered from 3 to 1
- Some window widths show one video fewer per row because of the corrected spacing

## [1.0.4] - 2026-12-21

### Fixed

- Script running inside embedded YouTube players
- Video spacing being applied to Shorts shown inside a video grid
- Overlapping timers that could stop newer polling or start it twice
- YouTube's own layout values being removed from a grid on playlist pages

### Changed

- Replaced polling, retries and navigation tracking with observers that react when a grid appears or changes size
- Shortened debug messages so they no longer include a log level

### Removed

- Handling for the `elements-per-row` attribute, which doesn't affect the grid's layout
- Content Security Policy nonce lookup, which YouTube's pages don't provide

## [1.0.3] - 2026-12-21

### Fixed

- Tiny thumbnails on channel pages, caused by counting videos for the whole window instead of the grid
- Video grid held to a narrow centered column on channel pages
- Grid not updating after navigation when YouTube kept the previous page's grid in the document
- Shorts grids showing one item fewer per row than YouTube's own layout
- Grid updates being postponed for as long as the page kept changing

### Changed

- The number of videos per row is based on the grid's width, which excludes the sidebar
- Layout rules apply only to video grids and the column that holds them

## [1.0.2] - 2025-05-30

### Fixed

- Resolved video grid overlap with playlist info section on playlist pages by skipping script execution and removing residual CSS/styles.
- Fixed navigation issue where the script failed to apply after transitioning to/from playlist pages without requiring a full page refresh.

### Changed

- Refactored codebase for improved maintainability, introducing `GridManager` and `NavigationManager` modules to encapsulate grid and navigation logic.
- Enhanced logging with categorized levels (`info`, `debug`, `error`) and reduced verbosity for clearer debugging output.
- Reorganized code into logical sections (Constants, Utilities, Grid Management, Navigation, Initialization) with a centralized `CONFIG` object for constants.
- Improved commenting with JSDoc documentation and inline explanations to enhance code clarity and future maintenance.
- Adopted JavaScript best practices, including `const` for immutable variables, consistent error handling, and performance optimizations (e.g., reduced polling frequency).

## [1.0.1] - 2025-05-13

### Added

- Handling for `elements-per-row` attribute to align with YouTube's Polymer bindings
- Normalized margins for first-column items (`[is-in-first-column]`) to 8px
- Vertical spacing with 16px bottom margin and 10px gap
- Content Security Policy (CSP) compliance using `<style>` element with nonce
- Single-page application (SPA) navigation support via URL monitoring and `popstate` events
- Production-ready comments for maintainability

### Changed

- Updated grid calculation parameters: `videoWidth=340px`, `margin=40px`, `gap=10px`
- Switched to `Math.round` for item calculation to balance item count and space usage
- Optimized polling: 200ms for 5 seconds (early), 1000ms for 25 seconds (regular), with early termination after 5 stable checks
- Increased initial retries to 20 at 100ms intervals for faster grid detection
- Added debouncing (50ms) for grid updates and throttling (100ms) for resize events
- Changed execution timing to `document-end` for earlier grid styling
- Improved observer to monitor `#contents`, `ytd-two-column-browse-results-renderer`, or `ytd-app` with specific attributes (`style`, `class`, `hidden`, `elements-per-row`)

### Fixed

- Grid reverting to 3 items on Subscriptions tab
- Flicker during initial grid load
- Uneven first-column margins causing layout inconsistencies

## [1.0.0] - 2024-04-25

### Added

- Initial release of YouTube Dynamic Video Grid
- Dynamic adjustment of `ytd-rich-grid-renderer` to set `--ytd-rich-grid-items-per-row` and `--ytd-rich-grid-posts-per-row` based on window width
- Support for 3 to 12 items per row, calculated using `videoWidth=340px`, `margin=32px`, `gap=16px`
- MutationObserver on `#primary` or `document.body` to detect grid changes
- Polling every 250ms for 10 seconds to ensure initial grid load
- Event listeners for window `resize` and `load` events
