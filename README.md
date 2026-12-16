# Taiwan GIS for Metabase 🇹🇼

[![Dashboard Preview](https://placehold.co/1200x600/4a90e2/ffffff?text=Taiwan+GIS+Dashboard+Preview)](https://github.com/your-org/metabase-gis-taiwan-gis-taiwan)
*Figure 1: Taiwan GIS Dashboard with map visualization*

Automated setup of Taiwan geographic data for Metabase. Download coordinates from OpenStreetMap, upload to Metabase, and create map visualizations with one command.

## ✨ Features

- **Automatic data download** from OpenStreetMap
- **22 Taiwan cities** with coordinates
- **374 districts** with coordinates  
- **Semantic type auto-configuration** (Latitude, Longitude, City)
- **Map visualizations** ready to use
- **Customer geographic analysis** examples
- **Agent-compatible** (works with metabase-as-code)

## 🚀 Quick Start

### Method 1: Automated (Recommended)

```bash
git clone https://github.com/your-org/metabase-gis-taiwan-gis-taiwan.git
cd metabase-gis-taiwan
./quickstart.sh --profile local
```

### Method 2: Manual

```bash
# 1. Download data
git clone https://github.com/your-org/metabase-gis-taiwan-gis-taiwan.git
cd metabase-gis-taiwan
node scripts/metabase-gis-taiwan.mjs download

# 2. Upload to Metabase
mb upload csv --file data/taiwan_cities.csv
mb upload csv --file data/taiwan_districts.csv

# 3. Setup semantic types in Metabase UI:
#    - lat → Latitude
#    - lng → Longitude  
#    - city → City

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

![Taiwan Cities Map](https://placehold.co/800x500/27ae60/ffffff?text=Taiwan+Cities+Map+Visualization)
*Figure 2: Interactive map showing all 22 Taiwan counties/cities*

### 2. Customer Geographic Analysis 📍
Analyze where your customers are located across Taiwan.

![Customer Distribution](https://placehold.co/800x500/e74c3c/ffffff?text=Customer+Geographic+Distribution)
*Figure 3: Customer distribution by region*

### 3. Sales by Region 📈
Combine sales data with geographic information.

### 4. Logistics & Delivery 🚚
Optimize delivery routes based on customer locations.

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
| lat | `type/Latitude` | Latitude coordinate |
| lng | `type/Longitude` | Longitude coordinate |
| city | `type/City` | City name (with dropdown filter) |
| district | `type/City` | District name (with dropdown filter) |

## 📖 Documentation

- **SKILL.md** - Agent skill documentation (for AI coding agents)
- **REPO_GUIDE.md** - Repository structure and deployment guide
- **COMPLETED.md** - Implementation details and examples

## 🤝 Integration with metabase-as-code

This tool works seamlessly with the [metabase-as-code](https://github.com/humorless/metabase-as-code) skill:

```bash
# Use the metabase-as-code skill to manage all Metabase content
metabase-as-code push --all  # Push everything from repo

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

## 📷 Screenshots Gallery

| Dashboard | Map | Quick Start |
|-----------|-----|-------------|
| ![Dashboard](https://placehold.co/400x250/4a90e2/ffffff?text=Taiwan+GIS+Dashboard) | ![Map](https://placehold.co/400x250/27ae60/ffffff?text=Taiwan+Map) | ![CLI](https://placehold.co/400x250/f39c12/ffffff?text=Quick+Start) |
| Full dashboard with table & map | Interactive Taiwan map | One-command setup |

*Click images for full-resolution versions* *(replace with real screenshots from `screenshots/` directory)*

## 🎯 Next Steps

1. Explore the [metabase-gis-taiwan repository](https://github.com/your-org/metabase-gis-taiwan-gis-taiwan)
2. Try the [tutorial](docs/tutorial.md)
3. Join our [community](https://github.com/your-org/metabase-gis-taiwan-gis-taiwan/discussions)

## 📄 License

MIT License - feel free to use in your projects!

---

**Created for Metabase users who want to visualize Taiwan data! 🇹🇼**
