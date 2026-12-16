# Screenshots

This directory contains screenshots for the README.md documentation.

For detailed instructions on how to take screenshots, see [TAKING_SCREENSHOTS.md](TAKING_SCREENSHOTS.md).

## Current Metabase Content

The following Metabase content is already created and ready to screenshot:

- **Dashboard**: 台灣 GIS 數據儀表板 (ID: 19) - http://localhost:3000/dashboard/19
- **Map Card**: 台灣城市地圖 (ID: 123) - http://localhost:3000/card/123
- **Data Table**: Taiwan Cities (ID: 12) - 22 cities with lat/lng

## Suggested Screenshots

### 1. Dashboard Preview (Primary)
**File**: `screenshots/dashboard-preview.png`  
**Dimensions**: 1200x800 (or 1920x1080)  
**Content**: 
- Full Taiwan GIS Dashboard
- Show both table view and map view side by side
- Highlight Taiwan cities map visualization
- Include 2-3 cards visible

**Purpose**: Give users immediate visual context of what they'll get

### 2. CLI Usage
**File**: `screenshots/cli-demo.gif` or `screenshots/cli-demo.png`  
**Content**:
- Terminal window showing `./quickstart.sh --profile local`
- Show output: downloading, uploading, success messages
- Highlight the automated process

**Purpose**: Show how easy it is to use

### 3. Metabase UI
**File**: `screenshots/metabase-ui.png`  
**Content**:
- Metabase dashboard page
- Highlight "GIS數據分析" collection
- Show table names and card icons

**Purpose**: Show where content appears in Metabase

### 4. Map Visualization Close-up
**File**: `screenshots/map-closeup.png`  
**Content**:
- Close-up of the Taiwan map visualization
- Show cities marked on map
- Highlight zoom/interaction capabilities

**Purpose**: Show the visual appeal

## How to Generate Screenshots

### Option 1: Use Your Actual Metabase Instance (Recommended)
```bash
# 1. Run the setup
./quickstart.sh --profile local

# 2. Open Metabase in browser
open http://localhost:3000

# 3. Take screenshots of:
#    - Dashboard: http://localhost:3000/dashboard/19
#    - Cards list
#    - Map visualization
```

### Option 2: Use Screenshot Tools
**Mac**: `Cmd + Shift + 4` (selection), `Cmd + Shift + 5` (full menu)  
**Windows**: `Win + Shift + S`  
**Linux**: `Print Screen` or use `gnome-screenshot`

### Option 3: Use Screenshot as a Service (for demo)
For placeholder images, you can temporarily use:
```markdown
![Dashboard Preview](https://placehold.co/1200x800/4a90e2/ffffff?text=Taiwan+GIS+Dashboard+Preview)
```

But replace with real screenshots before publishing!

## Image Optimization

Before committing, optimize images:
```bash
# Using ImageMagick
convert -resize 1200x800\> input.png output.png

# Using sips (Mac)
sips -Z 1200 input.png --out output.png
```

## Recommended Image Specs

- **Format**: PNG (for sharp text) or JPG (for photos)
- **Max Width**: 1200px (fits most screens)
- **Max Height**: 800-1000px
- **File Size**: < 200KB per image
- **Colors**: Use Metabase color scheme (#4a90e2, #f5f6fa, #1c1d1e)

## Updated README.md Structure

```markdown
# Taiwan GIS for Metabase 🇹🇼

[![Dashboard Preview](screenshots/dashboard-preview.png)](screenshots/dashboard-preview.png)
*Figure 1: Complete Taiwan GIS Dashboard*

## Quick Start

[![CLI Demo](screenshots/cli-demo.gif)](screenshots/cli-demo.gif)
*Figure 2: One-command setup*

...

## Screenshots Gallery

| Preview | Description |
|---------|-------------|
| ![Dashboard](screenshots/dashboard-preview.png) | Full dashboard with table and map |
| ![CLI](screenshots/cli-demo.gif) | Automated setup in action |
| ![Map](screenshots/map-closeup.png) | Taiwan cities on map |
| ![UI](screenshots/metabase-ui.png) | Metabase organization |

## What Gets Created
```

## Quick Template for README with Screenshots

Replace the current Quick Start section with:

```markdown
## 🚀 Quick Start

[![Watch the demo](screenshots/cli-demo.gif)](screenshots/cli-demo.gif)
*Figure 1: One-command setup in action*

### Automated (Recommended)

```bash
git clone https://github.com/humorless/metabase-gis-taiwan.git
cd metabase-gis-taiwan
./quickstart.sh --profile local
```

### Manual Setup

See [REPO_GUIDE.md](REPO_GUIDE.md) for detailed manual setup.
```

## Pro Tips

1. **Use real screenshots** - Users trust real UI more than placeholders
2. **Keep consistent style** - Same color scheme, same angle
3. **Add captions** - Explain what users are seeing
4. **Optimize size** - Large images slow down page load
5. **Test on mobile** - Ensure screenshots look good on phones

## Current Status

✅ Screenshot directory created  
⚠️  Need to add actual screenshots  
⏳  Replace placeholder text with real images

## Next Steps

1. Run `./quickstart.sh --profile local` on your Metabase
2. Take screenshots of the dashboard
3. Add captions
4. Commit to repository
5. Update README.md with screenshot references
