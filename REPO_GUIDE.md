# Taiwan GIS for Metabase - GitHub Repo Guide

## 📁 Repo Structure

```
metabase-gis-taiwan/
├── SKILL.md                    # Agent skill description (required by metabase-as-code)
├── README.md                   # User-facing documentation
├── package.json                # Node.js package configuration
├── scripts/
│   └── metabase-gis-taiwan.mjs            # Main CLI script (metabase-gis-taiwan)
├── data/
│   ├── taiwan_cities.csv       # 22 Taiwan cities (can be regenerated)
│   └── taiwan_districts.csv    # 374 Taiwan districts (can be regenerated)
├── metabase/                   # Metabase content definitions
│   ├── mbac.json               # Profile configuration
│   ├── collections.json        # Collection definitions
│   ├── cards/
│   │   ├── taiwan-cities-table.json
│   │   ├── taiwan-cities-map.json
│   │   └── customer-geo.json
│   └── dashboards/
│       └── taiwan-gis-dashboard.json
└── docs/
    └── tutorial.md             # Step-by-step tutorial
```

## 🚀 Quick Start for Users

### Option 1: Manual Setup (Simple)

1. **Download data**
   ```bash
   git clone https://github.com/your-org/metabase-gis-taiwan-gis-taiwan.git
   cd metabase-gis-taiwan
   node scripts/metabase-gis-taiwan.mjs download --output ./data
   ```

2. **Upload to Metabase**
   ```bash
   mb upload csv --file data/taiwan_cities.csv
   mb upload csv --file data/taiwan_districts.csv
   ```

3. **Setup semantic types in Metabase UI**
   - Go to the uploaded table
   - Edit field metadata:
     - `lat` → `Latitude`
     - `lng` → `Longitude`
     - `city` → `City`

4. **Create cards and dashboard in Metabase UI**
   - Map visualization using lat/lng
   - Table view showing cities
   - Dashboard combining both

### Option 2: Automated Setup (With metabase-gis-taiwan)

```bash
git clone https://github.com/your-org/metabase-gis-taiwan-gis-taiwan.git
cd metabase-gis-taiwan
npx . setup --profile local
```

This will:
- Download Taiwan coordinates
- Upload to Metabase
- Setup semantic types
- Create cards and dashboard

### Option 3: With metabase-as-code Skill

If using the metabase-as-code skill:

```bash
# The skill will automatically:
# 1. Detect when you need Taiwan GIS
# 2. Use metabase-gis-taiwan to set it up
# 3. Track IDs and manage updates
```

## 📝 Recommended Publishing Methods

### 1. GitHub Repository (RECOMMENDED ✅)

**Benefits:**
- Version control
- Easy updates
- Community contributions
- CI/CD integration
- Works with agents (metabase-as-code)

**Structure:**
```bash
mkdir metabase-gis-taiwan
cd metabase-gis-taiwan

# Initialize
git init
npm init

# Add files
# - SKILL.md (agent skill)
# - README.md (user docs)
# - package.json
# - scripts/metabase-gis-taiwan.mjs
# - data/*.csv
# - metabase/definitions

# Commit
git add .
git commit -m "Initial Taiwan GIS setup for Metabase"
```

**GitHub Actions CI (optional):**
```yaml
name: Test Taiwan GIS Setup
on: [push]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '20'
      - run: node scripts/metabase-gis-taiwan.mjs --help
      - run: node scripts/metabase-gis-taiwan.mjs download --output ./test-data
      - run: test -f ./test-data/taiwan_cities.csv
```

### 2. npm Package (Alternative)

**Benefits:**
- Easy installation: `npm install -g @your-org/metabase-gis-taiwan-gis-taiwan`
- Can be published to npm registry
- Works with `npx`

**Steps:**
```bash
# Update package.json
{
  "name": "@your-org/metabase-gis-taiwan-gis-taiwan",
  "version": "0.1.0",
  "bin": {
    "metabase-gis-taiwan": "scripts/metabase-gis-taiwan.mjs"
  },
  "type": "module"
}

# Test locally
npm link

# Publish (requires npm account)
npm publish --access public
```

### 3. Docker Image (For Teams)

**Benefits:**
- All dependencies included
- Consistent environment
- Easy deployment

**Dockerfile:**
```dockerfile
FROM node:20-alpine

WORKDIR /app

# Install mb CLI
RUN npm install -g @metabase/cli

# Copy scripts and data
COPY scripts/ scripts/
COPY data/ data/

# Make executable
RUN chmod +x scripts/*.mjs

CMD ["node", "scripts/metabase-gis-taiwan.mjs"]
```

**Build and run:**
```bash
docker build -t metabase-gis-taiwan .
docker run -v $(pwd)/data:/app/data metabase-gis-taiwan download
```

## 🎯 Skill Design Patterns (参考 metabase-as-code)

### 1. Trigger Conditions

Your skill should trigger on:
- "make a Taiwan map"
- "add Taiwan GIS to Metabase"
- "setup Taiwan coordinates"
- "create Taiwan dashboard"

Add to `SKILL.md` description:
```markdown
description: >-
  Use when you need to create, deploy, or fix Taiwan GIS content for Metabase.
  Not for general Metabase questions; use metabase-cli for those.
```

### 2. Command Structure

Follow `mbac` pattern:
```bash
metabase-gis-taiwan init      # Setup
metabase-gis-taiwan push      # Deploy
metabase-gis-taiwan status    # Check
metabase-gis-taiwan diff      # Compare
```

### 3. Placeholders

Use `@card:`, `@table:`, `@dashboard:` placeholders:
```json
{
  "source-table": "@table:PUBLIC.taiwan_cities_complete"
}
```

### 4. ID Tracking

Maintain `ids/local.json`:
```json
{
  "collections": {
    "gis-analysis": 26
  },
  "items": {
    "cards/taiwan-cities-table.json": 122,
    "cards/taiwan-cities-map.json": 123,
    "dashboards/taiwan-gis-dashboard.json": 19
  }
}
```

## 📚 Comparison: metabase-as-code vs Taiwan GIS

| Feature | metabase-as-code | Taiwan GIS |
|---------|-----------------|------------|
| **Purpose** | General Metabase content | Taiwan-specific GIS data |
| **Scope** | All Metabase items | Taiwan coordinates + maps |
| **Data Source** | User-provided | OpenStreetMap API |
| **Command** | `mbac push` | `metabase-gis-taiwan setup` |
| **Placeholders** | `@card:`, `@table:` | Same pattern |
| **ID Tracking** | `ids/*.json` | Same pattern |
| **Integration** | Standalone skill | Can use metabase-as-code |

## 🔧 Best Practices

### For Users:
1. ✅ **Start with download**: Always download latest coordinates first
2. ✅ **Test locally**: Use `--profile local` before production
3. ✅ **Commit definitions**: Keep `metabase/` in version control
4. ✅ **Update periodically**: Refresh coordinates quarterly

### For Developers:
1. ✅ **Follow mbac pattern**: Consistent with metabase-as-code
2. ✅ **Error handling**: Graceful errors with helpful messages
3. ✅ **Idempotent**: Safe to run multiple times
4. ✅ **Document**: Clear README and SKILL.md

## 📖 Documentation Structure

### README.md (User facing)
- Quick start guide
- Example use cases
- Troubleshooting
- Configuration

### SKILL.md (Agent facing)
- Trigger conditions
- Command reference
- File format specs
- Do/don't guidelines

### docs/tutorial.md (Step-by-step)
- "I want to make a Taiwan map"
- "I want to analyze customer locations"
- "I want to integrate sales with GIS"

## 🚀 Deployment Checklist

- [ ] GitHub repo created
- [ ] SKILL.md added
- [ ] README.md written
- [ ] package.json configured
- [ ] scripts/metabase-gis-taiwan.mjs working
- [ ] data/ folder committed
- [ ] Test run on clean Metabase
- [ ] Documentation complete
- [ ] GitHub Actions CI (optional)
- [ ] Published to npm (optional)

## 📞 Support

For issues:
- GitHub Issues: https://github.com/your-org/metabase-gis-taiwan-gis-taiwan/issues
- Discord: #metabase-gis channel
- Email: gis@yourcompany.com
