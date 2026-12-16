# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.2] - 2024-12-16

### Fixed
- 🛠️ Fixed quickstart.sh to use `setup` command for automated semantic types
- 🛠️ Fixed VALIDATION.md command references (validate → validate-gis-data.mjs)

### Changed
- 📦 Updated package version to 0.1.2

## [0.1.1] - 2024-12-16

### Fixed
- 🛠️ Fixed SKILL.md to use correct script command format (`node scripts/metabase-gis-taiwan.mjs` instead of `mbac gis`)
- 📝 Updated all command references in SKILL.md to match actual script usage

### Changed
- 📦 Updated package version to 0.1.1

## [0.1.0] - 2024-12-16

### Added
- ✨ Initial release of Taiwan GIS setup for Metabase
- 🇹🇼 Taiwan 22 cities with coordinates (台北, 台中, 台南, 高雄, etc.)
- 📍 374 districts with coordinates
- 🗺️ Automatic semantic type configuration:
  - `lat` → `type/Latitude`
  - `lng` → `type/Longitude`
  - `city` → `type/State` (county-level administrative divisions)
  - `city_en` → `type/State` (English county-level names)
  - `district` → `type/City` (district-level administrative divisions)
  - `district_en` → `type/City` (English district-level names)
- 📊 Map visualization cards ready to use
- 📑 Complete GIS dashboard template
- 📖 Comprehensive documentation (SKILL.md, README.md)

### Features
- Automatic data download from OpenStreetMap Nominatim API
- CSV generation for Taiwan cities and districts
- Metabase upload and semantic type setup
- Map card creation with proper visualization settings
- Customer geographic analysis examples
- Agent-compatible (works with metabase-as-code)

### Technical Details
- Node.js module format (.mjs)
- Uses official `mb` CLI for Metabase integration
- Taiwan administrative division hierarchy:
  - `type/State` for county-level divisions (22 cities/counties)
  - `type/City` for district-level divisions (374 districts)
- Coordinate system: WGS84 (latitude/longitude)

### Known Limitations
- District data is a sample of major districts (not all 374 in current release)
- Requires Node.js 20+ and Metabase CLI (`mb`)
- Coordinate data from OpenStreetMap may need periodic updates

### Dependencies
- Node.js 20+
- Metabase CLI (`mb`) v1.48.0+
- OpenStreetMap Nominatim API (free, no API key required)

### Documentation
- SKILL.md - Agent skill documentation
- README.md - Quick start and usage guide

---

[0.1.2]: https://github.com/humorless/metabase-gis-taiwan/releases/tag/v0.1.2
[0.1.1]: https://github.com/humorless/metabase-gis-taiwan/releases/tag/v0.1.1
[0.1.0]: https://github.com/humorless/metabase-gis-taiwan/releases/tag/v0.1.0
