# Script Naming Convention - Summary

## Changes Made

All scripts have been renamed from `mbac-*` to `metabase-*` to avoid confusion with the official `metabase-as-code` tool.

## Script Files

### Main Script
- **Old name**: `scripts/mbac-gis.mjs`
- **New name**: `scripts/metabase-taiwan-gis.mjs`
- **Command**: `metabase-taiwan-gis` (when installed via npm)

### CLI Commands Available
- `metabase-taiwan-gis init` - Initialize Taiwan GIS setup
- `metabase-taiwan-gis download` - Download Taiwan coordinates
- `metabase-taiwan-gis upload` - Upload CSV to Metabase
- `metabase-taiwan-gis setup` - Full automated setup
- `metabase-taiwan-gis create-dashboard` - Create Taiwan GIS dashboard
- `metabase-taiwan-gis status` - Show setup status

### Alternative Names
- `mb-gis` - Shorter, easier to type
- `tw-gis` - Very short, Taiwan GIS focused

## Package.json

```json
{
  "bin": {
    "metabase-taiwan-gis": "scripts/metabase-taiwan-gis.mjs"
  }
}
```

## Usage Examples

### Using npx
```bash
npx metabase-taiwan-gis setup
```

### Using installed package
```bash
npm install -g metabase-taiwan-gis
metabase-taiwan-gis setup
```

### Using node directly
```bash
node scripts/metabase-taiwan-gis.mjs download
```

## Benefits of New Naming

1. **Clear separation**: Distinguish from `metabase-as-code`'s `mbac`
2. **Self-documenting**: `metabase-taiwan-gis` clearly indicates purpose
3. **No conflicts**: Won't conflict with other tools
4. **Professional**: Follows npm package naming conventions
5. **Easy to understand**: Users immediately know what it does

## Documentation Updates

All references updated in:
- ✅ README.md
- ✅ REPO_GUIDE.md  
- ✅ SKILL.md
- ✅ package.json
- ✅ quickstart.sh
- ✅ scripts/metabase-taiwan-gis.mjs

## Next Steps

If you prefer a shorter name, we can also use:
- `mb-gis` (Metabase GIS)
- `tw-gis` (Taiwan GIS)
- `taiwan-mb` (Taiwan Metabase)

Let me know if you'd like to change to a shorter name!
