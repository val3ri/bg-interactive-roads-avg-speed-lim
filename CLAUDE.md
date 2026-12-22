# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is an interactive web map visualization showing certified average speed monitoring sections on Bulgaria's road network. The application displays road segments where speed cameras monitor and calculate average vehicle speeds.

## Architecture

### Core Components

**Frontend (Vanilla JavaScript)**
- `index.html` - Bulgarian main application entry point with map container
- `en/index.html` - English main application entry point
- `globi-sredna-skorost.html`, `statistika.html`, `za-kartata.html` - Bulgarian public information pages
- `en/globi-sredna-skorost.html`, `en/statistika.html`, `en/za-kartata.html` - English public information pages
- `map-script.js` - Map page: Leaflet map, side panel / bottom sheet with list, search and details
- `schema.js` - Diagram view of the map page: one line per road, generated from the section coordinates
- `bulgaria-outline.js` - Simplified country outline (OpenStreetMap, ODbL) that sets Bulgaria apart from its neighbours
- `statistics.js` - Statistics page: table and SVG growth charts calculated from the road data
- `site.js` - Shared by all pages: light/dark theme and the mobile menu
- `i18n.js` - Language helper; fills `data-i18n`, `data-i18n-html` and `data-i18n-attr` elements
- `locales/bg.js`, `locales/en.js` - Translation dictionaries for all UI text
- `site.css` - Design tokens (colours, both themes), top bar, menu and information pages
- `map.css` - Map page only; loaded after `site.css`
- `404.html` - Served at any address, so its asset paths are absolute

**Data Layer**
- `roads-data-cached.js` - Main data file containing all road configurations with coordinates, speed limits, and camera metadata
- `cache-generator/roads-config.js` - Source configuration for generating cached coordinate data; repo tool blocked publicly through Cloudflare Pages Functions
- `cache-generator/cache-generator.html` - Utility tool for processing road configurations into cached format; repo tool blocked publicly through Cloudflare Pages Functions

**Assets**
- `camera-images/` - Contains JPG images of speed camera installations at various monitoring points

### Data Structure

Road data is organized in `ROAD_TRACKS` object with categories:
- `highways` - Motorways (магистрали) with 140 km/h speed limits
- `mainRoads` - First-class roads (първокласни пътища) with varying speed limits
- `secondaryRoads` - Secondary roads (if applicable)

Each road segment contains:
- Unique ID and Bulgarian name
- Start/end points with coordinates, descriptions, and camera images
- Speed limit and distance information
- Either exact coordinate arrays or interpolated paths

### Key Features

**Map Page**
- Side panel with totals, search, filter chips and the list of sections; selecting one opens its details
- Phones in portrait get a draggable bottom sheet (peek, half, full), phones in landscape a narrow side panel
- `Map / Diagram` switch (`localStorage.view`, `#schema` opens the diagram); both views share the list, search, filters and details
- Zoomed out, the basemap shows only the country, main roads and big cities; `simplify()` in `map-script.js` returns the rest from zoom 11
- A road that is not yet in `ROADS` in `schema.js` still gets a line, ordered west to east; add its code and end cities there
- "New" sections are the latest batch by `added_on` (or `active_since`); `status: "pending"` sections are grey, dashed and left out of all totals
- `active_since` of sections with `added_on` is the date BG Toll published them, so the details call it "published"
- Vector basemap from OpenFreeMap through MapLibre, with the layers recoloured per theme (`MAP_COLORS`), loaded after the sections; without WebGL or the CDN it falls back to OpenStreetMap tiles

**Theme**
- Follows the system until the visitor picks one (`localStorage.theme`); an inline script in each `<head>` applies it before the first paint

**Phone breakpoints** are repeated in `site.css`, `map.css` and `map-script.js`; change them together.

**Internationalization and SEO**
- Bulgarian remains the default language at root URLs.
- English pages are real static pages under `/en/`.
- Each public page has canonical and `hreflang` links for Bulgarian, English, and `x-default`.
- `sitemap.xml` includes all Bulgarian and English public URLs.
- The visible `BG | EN` switcher uses crawlable links between matching language versions.

## Development Workflow

### Making Data Changes

1. **Adding New Road Segments**: Edit `cache-generator/roads-config.js` to add new road configurations
2. **Regenerating Cache**: Use `cache-generator/cache-generator.html` locally to process configurations into `roads-data-cached.js`
3. **Camera Images**: Add corresponding JPG files to `camera-images/` directory using lowercase filenames matching location names

### Changing Scripts, Styles or Data

Browsers cache local `.js` and `.css` files for 4 hours. Pages load them with a version, for example `site.css?v=20261222-3`. After changing any of them, including `roads-data-cached.js`, raise the version in all HTML files.

The date of the data is in `brand.updated`, `header.title` and `pages.about.noteText` in both locale files, and in the matching static text of the pages. Static text in the HTML must equal the locale text.

### Testing Changes

Run `python3 serve.py` and open `http://localhost:8000/` or `/en/` - no build process required. The server supports the clean URLs used by the links. Third-party libraries are pinned with integrity hashes; update the hash together with the version.

### Code Organization

**Map Initialization Flow** (`map-script.js`):
1. Read `ROAD_TRACKS` and derive kind, colour, display name and search text for each section
2. Create the Leaflet map and draw the sections and camera points
3. Render totals, filter chips, list and legend
4. Load the basemap

## Data Sources

Road information sourced from [BG-Toll official website](https://www.bgtoll.bg/vaprosi-i-otgovori/sredna-skorost/wim). All coordinate data represents actual camera installation locations on the Bulgarian road network as of April 2026.
