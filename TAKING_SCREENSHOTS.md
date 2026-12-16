# Screenshots Guide

This guide explains how to take screenshots for the README.md documentation.

## Current Metabase Content

Based on the current setup, you should see:

### 1. Taiwan GIS Dashboard (ID: 19)
- **Location**: http://localhost:3000/dashboard/19
- **Cards included**:
  - Taiwan city table view
  - Taiwan city map visualization
  - Taiwan geographic analysis
  - Customer distribution map
  - Sales by region analysis

### 2. Taiwan City Map (ID: 123)
- **Type**: Map visualization
- **Shows**: 22 Taiwan cities marked on map
- **Location**: http://localhost:3000/card/123

## How to Take Screenshots

### Method 1: Browser Screenshot

1. Open Metabase: http://localhost:3000
2. Navigate to the dashboard: http://localhost:3000/dashboard/19
3. Take a full-page screenshot:
   - **Mac**: Cmd + Shift + 4 (select area), then Ctrl + Cmd + 4 (full page)
   - **Windows**: Win + Shift + S (select area)
   - **Linux**: Print Screen key
4. Save as PNG in `screenshots/` directory

### Method 2: Browser Extension

Install a screenshot extension:
- **Chrome**: "GoFullPage" or "Full Page Screen Capture"
- **Firefox**: "Full Page Screenshots" (built-in)

### Method 3: screenshot tool

```bash
# Using Safari
screenshot --fullpage http://localhost:3000/dashboard/19 > screenshots/dashboard.png

# Using Chrome DevTools
1. Open DevTools (F12)
2. Go to Command Menu (Ctrl+Shift+P)
3. Type "screenshot"
4. Choose "Capture full page screenshot"
```

## Suggested Screenshots

### 1. Dashboard Preview (Main)
**File**: `screenshots/dashboard-preview.png`  
**Dimensions**: 1200x800 (or 1920x1080)  
**URL**: http://localhost:3000/dashboard/19  
**Content**: 
- Full dashboard with all cards visible
- Show both table and map cards side by side
- Highlight TaiwanGIS collection

### 2. Map Visualization (Close-up)
**File**: `screenshots/map-closeup.png`  
**Dimensions**: 800x500  
**URL**: http://localhost:3000/card/123  
**Content**:
- Taiwan map with all 22 cities
- Zoom level showing all cities
- Map controls visible

### 3. Quick Start (CLI)
**File**: `screenshots/cli-demo.png`  
**Dimensions**: 800x400  
**Content**:
- Terminal window running `./quickstart.sh --profile local`
- Show success messages
- Highlight automated process

## Screenshot Tips

1. **Use Dark Mode** (if available) for better contrast
2. **Crop tightly** to show only relevant content
3. **Add captions** explaining what's shown
4. **Optimize size** - keep under 200KB per image
5. **Use PNG** for sharp text, JPG for photos

## Example Screenshot Workflow

```bash
# 1. Run the setup to ensure everything is created
./quickstart.sh --profile local

# 2. Open Metabase in browser
open http://localhost:3000/dashboard/19

# 3. Take screenshot
# Mac: Cmd+Shift+4, then select the dashboard area
# Windows: Win+Shift+S, then select area
# Linux: Print Screen, then paste into image editor

# 4. Save to screenshots directory
cp ~/Downloads/screenshot.png screenshots/dashboard-preview.png

# 5. Optimize image (optional)
sips -Z 1200 screenshots/dashboard-preview.png --out screenshots/dashboard-preview.png
```

## Update README.md

After adding screenshots, update the placeholders:

```markdown
<!-- Before -->
![Dashboard](https://placehold.co/400x250/4a90e2/ffffff?text=Taiwan+GIS+Dashboard)

<!-- After -->
![Dashboard](screenshots/dashboard-preview.png)
```

## Current Status

✅ Screenshot directory created  
⚠️  Need to add actual screenshots  
⏳  Update README.md with real image paths  

## Recommended Screenshot Order

1. Dashboard preview (main)
2. Map visualization (close-up)
3. CLI quick start demo
4. Metabase UI organization

## Image Optimization Script

```bash
#!/bin/bash
# scripts/optimize-screenshots.sh

for img in screenshots/*.png; do
  sips -Z 1200 "$img" --out "$img" 2>/dev/null || convert -resize 1200x800\> "$img" "$img" 2>/dev/null
done
```

## Next Steps

1. Run `./quickstart.sh --profile local` to ensure all content is ready
2. Open http://localhost:3000/dashboard/19 in browser
3. Take screenshots as described above
4. Add screenshots to `screenshots/` directory
5. Update README.md with real image paths
6. Commit and push to GitHub
