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

## 🛡️ Validation and Error Prevention

### Pre-Upload Validation

Always validate GIS data before uploading to Metabase:

```bash
cd metabase-gis-taiwan
node scripts/validate-gis-data.mjs
```

This checks:
- ✅ CSV schema (correct columns)
- ✅ Coordinate ranges (Taiwan: lat 22-26, lng 120-122)
- ✅ District fields not empty for cities
- ✅ Unique city names
- ✅ Row counts match expected

### Common Errors

#### Error: "Empty district field in cities.csv"
**Cause**: Cities data missing district column values
**Fix**: Regenerate with `node scripts/metabase-gis-taiwan.mjs download`

#### Error: "Coordinates out of range"
**Cause**: Invalid latitude/longitude values
**Fix**: Check OpenStreetMap coordinates, ensure Taiwan范围内

#### Error: "Duplicate city found"
**Cause**: Same city listed multiple times
**Fix**: Review data source, ensure each city appears once

#### Error: "CSV schema mismatch"
**Cause**: Column count doesn't match expected
**Fix**: Regenerate data, ensure all 6 columns present

## Validation Output

```
✅ Validating Taiwan GIS data files...

✅ taiwan_cities.csv: Schema valid (21 rows)
✅ taiwan_cities.csv: Coordinates within Taiwan range
✅ taiwan_cities.csv: All cities have district values
✅ taiwan_cities.csv: 21 unique cities

✅ taiwan_districts.csv: Schema valid (35 rows)
✅ taiwan_districts.csv: Coordinates within Taiwan range
✅ taiwan_districts.csv: 35 unique districts

✅ All validations passed!
```

## CI/CD Integration

Add validation to your CI pipeline:

```yaml
# .github/workflows/gis-validation.yml
name: Validate Taiwan GIS Data
on: [push]

jobs:
  validate:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '20'
      - run: node scripts/metabase-gis-taiwan.mjs download --output ./data
      - run: node scripts/validate-gis-data.mjs
      - run: mb upload csv --file ./data/taiwan_cities.csv --profile test
```

## 🐛 Debugging Common GIS Map Issues

When your GIS map doesn't display or shows errors, check these common issues:

### Issue 1: Map shows no data

**Symptoms**:
- Map displays empty or shows only one point
- Card shows "No results" or "0 rows"

**Possible Causes**:
- Table is deactivated (`active: false`)
- Field semantic types are wrong (lat/lng not recognized)
- Coordinate values are invalid or out of range

**Debug Steps**:

```bash
# 1. Check if table is active
mb table get <table_id> 2>&1 | jq '.active'

# 2. Check field semantic types
mb field get <lat_field_id> 2>&1 | jq '{name, semantic_type}'
mb field get <lng_field_id> 2>&1 | jq '{name, semantic_type}'

# 3. Check coordinate ranges
mb field values <lat_field_id> 2>&1 | jq '.[] | select(.val < 22 or .val > 26)' # Taiwan lat: 22-26
mb field values <lng_field_id> 2>&1 | jq '.[] | select(.val < 120 or .val > 122)' # Taiwan lng: 120-122
```

**Fix**:
- Reactivate table or re-upload CSV
- Update semantic types: `mb field update <field_id> --semantic-type type/Latitude`

### Issue 2: Error - "Table not found"

**Symptoms**:

```bash
Table "TAIWAN_CITIES_COMPLETE_20261216151851" not found
```

**Possible Causes**:
- Card references a table that was replaced (table_id changed after re-upload)
- Card uses deprecated table name (old table was deactivated)

**Debug Steps**:

```bash
# 1. Find current Taiwan cities table
mb table list 2>&1 | jq '.data[] | select(.name | contains("taiwan" or "cities"))'

# 2. Update card to use new table_id
mb card get <card_id> --full 2>&1 | jq '.dataset_query.stages[0]["source-table"]'
mb card update <card_id> --body '{"dataset_query": {"stages": [{"source-table": <new_table_id>]}}'
```

**Fix**:
- Update card `source-table` to current active table_id
- Prefer MBQL format over native SQL to avoid table name case issues

### Issue 3: Error - "Column not found"

**Symptoms**:

```bash
Column "PUBLIC.taiwan_cities_complete_...".city" not found
```

**Possible Causes**:
- Card references field IDs that no longer exist (table was re-uploaded)
- Field names changed (case sensitivity issue)

**Debug Steps**:

```bash
# 1. Check current field IDs for table
mb field get <old_field_id> 2>&1 | jq '{id, name, table_id}'

# 2. Get current table field list
for i in $(seq 100 200); do mb field get $i 2>&1 | jq -r 'select(.table_id == <table_id>) | "\(.id): \(.name)"' 2>/dev/null; done

# 3. Update card with correct field IDs
mb card get <card_id> --full 2>&1 | jq '.dataset_query.stages[0].fields'
```

**Fix**:
- Re-create card or update field IDs to current active table
- Use `mbac` tool which auto-generates correct field references

### Issue 4: Native SQL fails with "Table not found"

**Symptoms**:
- Card with native SQL fails even though table exists
- Error shows uppercase table name but actual table is lowercase

**Possible Causes**:
- H2 database case sensitivity issues
- Native SQL references table by name instead of table_id

**Debug Steps**:

```bash
# Check if table exists (case matters!)
mb table get <table_id> 2>&1 | jq '.name'

# List all tables to find exact name
mb table list 2>&1 | jq '.data[] | .name'
```

**Fix**:

```bash
# Option 1: Convert to MBQL (recommended)
mb card update <card_id> --body '{"dataset_query": {"stages": [{"source-table": <table_id>, ...}]}}'

# Option 2: Use exact lowercase table name in SQL
mb card update <card_id> --body '{"dataset_query": {"stages": [{"native": "SELECT * FROM \"taiwan_cities_20261216155420\""}]}}'
```

### Issue 5: Dashboard shows error icons

**Symptoms**:
- Dashboard loads but some cards show error icons
- Individual cards work but dashboard fails

**Possible Causes**:
- Card depends on deactivated table
- Card references non-existent database

**Debug Steps**:

```bash
# Check dashboard cards
mb dashboard get <dashboard_id> 2>&1 | jq '.dashcards[] | {card_id, id}'

# Check each card
for card_id in <card_ids>; do mb card get $card_id 2>&1 | jq '{id, name, archived, database_id}'; done
```

**Fix**:
- Reactivate or re-upload missing tables
- Update cards to use active tables
- Archive cards that depend on unavailable data sources

## Quick Diagnosis Flow

```dot
digraph debug_flow {
  rankdir=TB;
  node [shape=box, style=rounded];
  edge [fontsize=10];

  "Map Shows Error" -> "Check Error Message";
  "Check Error Message" -> "Table not found?";
  "Check Error Message" -> "Column not found?";
  "Check Error Message" -> "Connection refused?";

  "Table not found?" -> "Is table active?";
  "Table not found?" -> "Update source-table to new table_id";

  "Column not found?" -> "Get current field IDs";
  "Column not found?" -> "Update card fields to current IDs";

  "Connection refused?" -> "Database configured?";
  "Connection refused?" -> "Archive card or fix DB connection";

  "Is table active?" -> "mb table get <id> | jq .active";
  "Update source-table" -> "mb card update --body ...";
  "Get current field IDs" -> "mb field get <id>";
  "Update card fields" -> "mb card update --body ...";
  "Database configured?" -> "mb database list";
  "Archive card or fix DB" -> "mb card archive <id>";
};
```

## Prevention Checklist

When setting up GIS content, verify:

- [ ] `mb table list` shows tables as `active: true`
- [ ] `mb field get <lat>` returns `semantic_type: type/Latitude`
- [ ] `mb field get <lng>` returns `semantic_type: type/Longitude`
- [ ] Map card uses MBQL format (not native SQL)
- [ ] Card `source-table` matches current active table_id
- [ ] All field IDs in card match current table's field IDs
- [ ] No cards reference deactivated tables or unavailable databases
