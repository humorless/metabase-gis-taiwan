---
name: metabase-gis-taiwan
description: >-
  Use when you need to create, deploy, or fix Taiwan GIS (geographic information system) content for Metabase.
  This includes setting up Taiwan city/district coordinates, creating map visualizations, analyzing customer geographic distribution, or integrating GIS data with sales data.
  Not for general Metabase questions or admin settings; use metabase-cli for those.
---

# metabase-gis-taiwan

This skill provides automated setup of Taiwan GIS data for Metabase. It uses the official `mb` CLI to:

- Download Taiwan city/district coordinates from OpenStreetMap
- Upload GIS data to Metabase
- Set proper semantic types for map visualizations
- Create cards (questions) and dashboards for geographic analysis
- Integrate GIS with existing sales data

## When to Use

**Use this skill when:**
- You need to set up Taiwan GIS data for the first time
- You need to refresh Taiwan coordinates from OpenStreetMap
- You need to create map visualizations with Taiwan cities/districts
- You need to analyze customer geographic distribution across Taiwan
- You need to integrate GIS data with existing sales data (PEOPLE, ORDERS tables)

**Do NOT use this skill for:**
- General Metabase configuration or admin tasks
- Non-Taiwan geographic data
- Database schema design
- Query optimization

## Quick Reference

| Task | Command |
|------|---------|
| Initialize Taiwan GIS setup | `mbac gis init --profile local --database "Sample Database"` |
| Push all GIS content to Metabase | `mbac gis push --profile local` |
| Check GIS status | `mbac gis status --profile local` |
| Refresh Taiwan coordinates | `mbac gis refresh --profile local` |
| Create custom map card | `mbac gis create-card --name <name> --type map` |
| Create dashboard | `mbac gis create-dashboard --name "台灣GIS儀表板"` |

## Core Workflow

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

## Semantic Types

The skill automatically sets these semantic types:

| `lat` | `type/Latitude` | Latitude for maps |
| `lng` | `type/Longitude` | Longitude for maps |
| `city` | `type/State` | Taiwan county-level administrative divisions (省級) |
| `city_en` | `type/State` | English county-level names |
| `district` | `type/City` | Taiwan district-level administrative divisions (城市級) |
| `district_en` | `type/City` | English district-level names |

## Common Mistakes

| Mistake | Why It's Bad | Fix |
|---------|--------------|-----|
| Editing GIS content directly in Metabase UI | Changes won't be tracked in git | Use `mbac gis` commands only |
| Editing `ids/` files manually | Can cause ID mismatches | Regenerate with `mbac gis push` |
| Using `mb card create` for GIS | Bypasses skill validation | Use `mbac gis push` |
| Pushing to production without testing | Can break dashboards | Test on non-production first |
| Skipping `mbac diff` | May overwrite UI changes | Always run `mbac diff` before push |

## Red Flags

Watch out for these rationalizations:

| Excuse | Reality |
|--------|---------|
| "I'll just make one quick change in the UI" | Changes won't be tracked, causes merge conflicts later |
| "I don't have time to run mbac diff" | Fixing merge conflicts takes more time |
| "The UI change is minor, it won't matter" | Small changes accumulate and break automation |
| "I'll commit the changes later" | Later never comes; changes stay untracked |

## References

- **VALIDATION.md** - Detailed validation procedures and error prevention
- **README.md** - Overview and quick start guide
- **REPO_GUIDE.md** - Repository structure and deployment guide
- **OpenStreetMap Nominatim API** - Coordinates data source
- **Metabase Maps Docs** - Map visualization documentation
- **mb CLI Documentation** - Command-line interface reference

## Best Practices

1. **Always use `mbac` instead of direct `mb` commands** for GIS content
2. **Commit `ids/` folder** to track Metabase IDs
3. **Use semantic types** for all GIS fields
4. **Test on non-production first** before pushing to production
5. **Refresh coordinates** quarterly from OpenStreetMap
