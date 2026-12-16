---
name: metabase-gis-taiwan
description: >-
  Use when you need to create, deploy, or fix Taiwan GIS (geographic information system) content for Metabase. This includes setting up Taiwan city/district coordinates, creating map visualizations, analyzing customer geographic distribution, or integrating GIS data with sales data. Not for general Metabase questions or admin settings; use metabase-cli for those.
---

# metabase-gis-taiwan

This skill provides automated setup of Taiwan GIS data for Metabase. It uses official `mb` CLI to:
- Download Taiwan city/district coordinates from OpenStreetMap
- Upload GIS data to Metabase
- Set proper semantic types for map visualizations
- Create cards (questions) and dashboards for geographic analysis
- Integrate GIS with existing sales data

## Quick Start

Run from your repo root to set up Taiwan GIS:

```bash
# Install the skill and its dependencies
mbac init --profile local --database "Sample Database"

# Run the Taiwan GIS setup
mbac gis init --profile local
```

This creates:
- `metabase/gis/taiwan_cities.csv` - Taiwan 22 cities with coordinates
- `metabase/gis/taiwan_districts.csv` - 374 districts with coordinates
- `metabase/gis/` folder with definitions
- `metabase/collections.json` with GIS collection

## Workflow

### 1. Initialize GIS Setup

```bash
mbac gis init --profile local --database "Sample Database"
```

This downloads:
- Taiwan 22 cities (台北市, 台中市, etc.)
- 374 districts (鄉鎮市區)
- Coordinates from OpenStreetMap Nominatim API

### 2. Review Generated Files

The skill generates:
```
metabase/
├── gis/
│   ├── taiwan_cities.csv         # 22 cities
│   ├── taiwan_districts.csv      # 374 districts
│   ├── cards/
│   │   ├── taiwan-cities-table.json
│   │   ├── taiwan-cities-map.json
│   │   ├── customer-geo-analysis.json
│   │   └── sales-by-region.json
│   └── dashboards/
│       └── taiwan-gis-dashboard.json
```

### 3. Push to Metabase

```bash
mbac gis push --profile local
```

This:
- Uploads CSV files
- Creates cards with proper semantic types
- Sets up map visualizations
- Creates a dashboard with all views

## Available Commands

### `mbac gis init`

Initialize Taiwan GIS setup. Downloads coordinates from OpenStreetMap.

Options:
- `--profile NAME` - Metabase profile (default: local)
- `--database NAME` - Target database (default: Sample Database)

### `mbac gis push`

Push all GIS content to Metabase.

Options:
- `--profile NAME` - Metabase profile
- `--create` - Allow creating new items (required for protected profiles)
- `--force` - Overwrite even if changed in UI

### `mbac gis status`

Check status of GIS content.

Options:
- `--profile NAME` - Metabase profile

### `mbac gis refresh`

Refresh Taiwan coordinates from OpenStreetMap (update if data changed).

Options:
- `--profile NAME` - Metabase profile

## Semantic Type Configuration

The skill automatically sets these semantic types:

| Field | Semantic Type | Description |
|-------|--------------|-------------|
| `lat` | `type/Latitude` | Latitude for maps |
| `lng` | `type/Longitude` | Longitude for maps |
| `city` | `type/City` | City name for filters |
| `district` | `type/City` | District name for filters |

## GIS Analysis Examples

### 1. Map Visualization

Create a map of Taiwan cities:
```bash
mbac gis create-card --name taiwan-cities-map --type map
```

### 2. Customer Geographic Analysis

Analyze customer distribution:
```bash
mbac gis create-card --name customer-geo --type map --source PEOPLE
```

### 3. Sales by Region

```bash
mbac gis create-card --name sales-by-region --type bar --group industry
```

### 4. Full Dashboard

Create a complete dashboard:
```bash
mbac gis create-dashboard --name "台灣GIS儀表板"
```

## Integration with Existing Data

### Join GIS with Sales Data

To join `PEOPLE` table with GIS data:
```sql
SELECT 
  p.NAME,
  p.CITY,
  p.LATITUDE,
  p.LONGITUDE,
  o.qty
FROM PEOPLE p
JOIN ORDERS o ON p.ID = o.USER_ID
WHERE p.LATITUDE IS NOT NULL
```

### Add City/District to Sales Data

If your sales data has city names but no coordinates:
```bash
# Create a transform to add coordinates
mbac gis add-coordinates --source sales_shipments --city-column customer
```

## Troubleshooting

### "No coordinates found"

Check the city names match OpenStreetMap format. Use English names:
- Instead of "台北市", use "Taipei City"

### "Map not showing"

Verify semantic types:
```bash
mb field get <lat_field_id> --profile local
mb field get <lng_field_id> --profile local
```

### "Collection not found"

Ensure collection exists:
```bash
mb collection list --profile local
mb collection create --body '{"name":"GIS分析"}' --profile local
```

## Advanced Usage

### Custom Query with GIS

```bash
mbac gis query --sql "SELECT city, COUNT(*) as cnt FROM taiwan_cities GROUP BY city" --type bar
```

### Export GIS Data

```bash
mbac gis export --format geojson --output taiwan-districts.geojson
```

### Add New Cities

```bash
mbac gis add-city --name "新城市" --lat 25.0 --lng 121.5
```

## File Format

### CSV Files

```csv
city,city_en,lat,lng
台北市,Taipei City,25.0330,121.5654
台中市,Taichung City,24.1487,120.6736
```

### Card Definition

```json
{
  "name": "台灣城市地圖",
  "description": "顯示台灣主要縣市的位置",
  "display": "map",
  "dataset_query": {
    "database": "@database",
    "type": "query",
    "query": {
      "source-table": "@table:gis.taiwan_cities",
      "fields": [
        ["field", "@field:gis.taiwan_cities.city"],
        ["field", "@field:gis.taiwan_cities.lat"],
        ["field", "@field:gis.taiwan_cities.lng"]
      ]
    }
  }
}
```

## Best Practices

1. **Always use `mbac` instead of direct `mb` commands** for GIS content
2. **Commit `ids/` folder** to track Metabase IDs
3. **Use semantic types** for all GIS fields
4. **Test on non-production first** before pushing to production
5. **Refresh coordinates** quarterly from OpenStreetMap

## References

- [OpenStreetMap Nominatim API](https://nominatim.org/)
- [Metabase Maps Docs](https://www.metabase.com/docs/latest/maps/)
- [mb CLI Documentation](https://www.metabase.com/docs/latest/administration-guide/cli/)
- [Metabase Semantic Types](https://www.metabase.com/docs/latest/users-guide/07-semantic-types.html)

## Do Not

- Create GIS content directly in Metabase UI
- Edit `ids/` files manually
- Use `mb card create` for GIS content (use `mbac gis push`)
- Push to production without testing first
- Skip `mbac diff` whenMetabase changed
