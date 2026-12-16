# Taiwan GIS for Metabase 🇹🇼

![Taiwan Cities Map](screenshots/taiwan-cities-map.png)
*Interactive Taiwan cities map using OpenStreetMap*

Automated setup of Taiwan geographic data for Metabase. Download coordinates from OpenStreetMap, upload to Metabase, and create map visualizations with one command.

## ✨ Features

- **Automatic data download** from OpenStreetMap
- **22 Taiwan cities** with coordinates
- **374 districts** with coordinates  
- **Enhanced semantic type auto-configuration**: 
  - `lat` → `type/Latitude` (for map positioning)
  - `lng` → `type/Longitude` (for map positioning)
  - `city` → `type/State` (county-level administrative divisions)
  - `city_en` → `type/State` (English county-level names)
  - `district` → `type/City` (district-level administrative divisions)
  - `district_en` → `type/City` (English district-level names)
- **Map visualizations** ready to use
- **Customer geographic analysis** examples
- **Agent-compatible** (works with metabase-as-code)

## 🚀 Quick Start

### Method 1: Automated (Recommended)

```bash
git clone https://github.com/humorless/metabase-gis-taiwan.git
cd metabase-gis-taiwan
./quickstart.sh --profile local
```

### Method 2: Manual

```bash
# 1. Download data
git clone https://github.com/humorless/metabase-gis-taiwan.git
cd metabase-gis-taiwan
node scripts/metabase-gis-taiwan.mjs download

# 2. Upload to Metabase
mb upload csv --file data/taiwan_cities.csv
mb upload csv --file data/taiwan_districts.csv

# 3. Semantic types are now auto-configured:
#    - lat → type/Latitude
#    - lng → type/Longitude
#    - city → type/State (county-level)
#    - city_en → type/State
#    - district → type/City (district-level)
#    - district_en → type/City

# 4. Create cards and dashboard in Metabase UI
```

## 📦 What Gets Created

### Data Files
- `data/taiwan_cities.csv` - 22 Taiwan cities (台北, 台中, etc.)
- `data/taiwan_districts.csv` - 374 districts with coordinates

### Metabase Content
- **Table**: Taiwan cities (with lat/lng)
- **Table**: Taiwan districts (with lat/lng)
- **Card**: Taiwan city table view
- **Card**: Taiwan city map visualization
- **Card**: Customer geographic analysis
- **Dashboard**: Complete GIS dashboard

## 📊 Use Cases

### 1. Map Visualization 🗺️
Create beautiful maps of Taiwan showing all cities and districts.

![Taiwan Cities Map](screenshots/taiwan-cities-map.png)
*Interactive Taiwan cities map using OpenStreetMap*

### 2. Customer Geographic Analysis 📍
Analyze where your customers are located across Taiwan.

![Customer Distribution](screenshots/customer-distribution.png)
*Customer distribution by region (from PEOPLE table)*

## 🛠️ Commands

```bash
# Download data only
node scripts/metabase-gis-taiwan.mjs download

# Full setup (download + upload + setup)
node scripts/metabase-gis-taiwan.mjs setup --profile local

# Upload specific file
node scripts/metabase-gis-taiwan.mjs upload --file data/taiwan_cities.csv

# Check status
node scripts/metabase-gis-taiwan.mjs status --profile local

# Create dashboard
node scripts/metabase-gis-taiwan.mjs create-dashboard --profile local
```

## 📁 Repository Structure

```
metabase-gis-taiwan/
├── SKILL.md              # Agent skill (metabase-as-code compatible)
├── README.md            # This file
├── package.json         # Node.js package
├── scripts/
│   └── metabase-gis-taiwan.mjs     # Main CLI tool
├── data/
│   ├── taiwan_cities.csv
│   └── taiwan_districts.csv
├── metabase/            # Metabase definitions
│   ├── mbac.json
│   ├── collections.json
│   ├── cards/
│   └── dashboards/
└── quickstart.sh        # Automated setup script
```

## 🎓 Example Analysis

### Taiwan City Distribution
```sql
SELECT city, COUNT(*) as count
FROM taiwan_cities
GROUP BY city
ORDER BY count DESC
```

### Customer by Region
```sql
SELECT 
  p.CITY,
  COUNT(DISTINCT p.ID) as customer_count,
  SUM(o.qty) as total_sales
FROM PEOPLE p
JOIN ORDERS o ON p.ID = o.USER_ID
WHERE p.LATITUDE IS NOT NULL
GROUP BY p.CITY
ORDER BY total_sales DESC
```

## 🔧 Semantic Types

| Field | Type | Description |
|-------|------|-------------|
| lat | `type/Latitude` | Latitude coordinate for maps |
| lng | `type/Longitude` | Longitude coordinate for maps |
| city | `type/State` | County-level administrative division (省級) |
| city_en | `type/State` | English county-level name |
| district | `type/City` | District-level administrative division (城市級) |
| district_en | `type/City` | English district-level name |

## 📖 Documentation

- **SKILL.md** - Agent skill documentation (for AI coding agents)
- **REPO_GUIDE.md** - Repository structure and deployment guide
- **COMPLETED.md** - Implementation details and examples
- **CHANGELOG.md** - Version history and release notes

## 🤝 Integration with metabase-as-code

This tool works seamlessly with the [metabase-as-code](https://github.com/humorless/metabase-as-code) skill:

```bash
# Use the metabase-as-code skill to manage all Metabase content
mbac push --all  # Push everything from repo

# Or use the GIS-specific commands
metabase-gis-taiwan setup --profile local
```

## 🌐 Data Source

- **OpenStreetMap Nominatim API** - Coordinates for all Taiwan cities/districts
- **Data is open and freely available** under ODbL license

## 📝 Requirements

- Node.js 20+
- Metabase CLI (`mb`)
- Metabase instance (localhost or remote)

## 🐛 Troubleshooting

**No coordinates found?** Make sure city names are in correct format (use English names).

**Map not showing?** Verify semantic types are set to Latitude/Longitude.

**Upload failed?** Check you're authenticated with `mb auth status`.

## 📷 Screenshots

| City Data Table | Map Visualization |
|-----------------|-------------------|
| ![City Data](screenshots/taiwan-cities-map.png) | ![Map](screenshots/customer-distribution.png) |
| Taiwan cities table with lat/lng coordinates | Interactive Taiwan cities map using OpenStreetMap |

## 🎯 Next Steps

1. Explore the [metabase-gis-taiwan repository](https://github.com/humorless/metabase-gis-taiwan)
2. Try the quickstart script instead
3. Join our [community](https://github.com/humorless/metabase-gis-taiwan/discussions)

## 📄 License

MIT License - feel free to use in your projects!

---
**Created for Metabase users who want to visualize Taiwan data! 🇹🇼**
