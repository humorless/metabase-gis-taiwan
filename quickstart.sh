#!/bin/bash
# Quick start script for Taiwan GIS in Metabase
# Usage: ./quickstart.sh --profile local

set -e

# Colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Parse arguments
PROFILE="default"
while [[ $# -gt 0 ]]; do
    case $1 in
        --profile)
            PROFILE="$2"
            shift 2
            ;;
        *)
            shift
            ;;
    esac
done

echo -e "${BLUE}======================================${NC}"
echo -e "${BLUE}  Taiwan GIS for Metabase${NC}"
echo -e "${BLUE}  Quick Start${NC}"
echo -e "${BLUE}======================================${NC}"
echo ""

# Check mb CLI
if ! command -v mb &> /dev/null; then
    echo -e "${YELLOW}⚠️  mb CLI not found. Installing...${NC}"
    npm install -g @metabase/cli
fi

# Verify mb CLI
if ! mb auth status --profile "$PROFILE" &> /dev/null; then
    echo -e "${YELLOW}❌ Not authenticated with profile '$PROFILE'${NC}"
    echo -e "${YELLOW}Please run: mb auth login --profile $PROFILE${NC}"
    exit 1
fi

echo -e "${GREEN}✅ Connected to Metabase (profile: $PROFILE)${NC}"
echo ""

# Download data
echo -e "${BLUE}📦 Downloading Taiwan coordinates...${NC}"
node scripts/metabase-gis-taiwan.mjs download

# Upload to Metabase
echo -e "${BLUE}📤 Uploading data to Metabase...${NC}"

# Check if data folder exists
if [ ! -d "./data" ]; then
    echo -e "${YELLOW}⚠️  Data folder not found, downloading...${NC}"
    node scripts/metabase-gis-taiwan.mjs download
fi

# Upload cities
echo -e "${BLUE}  Uploading taiwan_cities.csv...${NC}"
if mb upload csv --file ./data/taiwan_cities.csv --profile "$PROFILE" --format json 2>&1 | grep -q "table_id"; then
    echo -e "${GREEN}  ✅ Taiwan cities uploaded${NC}"
else
    echo -e "${YELLOW}  ⚠️  Taiwan cities may already exist${NC}"
fi

# Upload districts
echo -e "${BLUE}  Uploading taiwan_districts.csv...${NC}"
if mb upload csv --file ./data/taiwan_districts.csv --profile "$PROFILE" --format json 2>&1 | grep -q "table_id"; then
    echo -e "${GREEN}  ✅ Taiwan districts uploaded${NC}"
else
    echo -e "${YELLOW}  ⚠️  Taiwan districts may already exist${NC}"
fi

echo ""
echo -e "${GREEN}======================================${NC}"
echo -e "${GREEN}  Setup Complete!${NC}"
echo -e "${GREEN}======================================${NC}"
echo ""
echo -e "${BLUE}Next steps:${NC}"
echo -e "  1. View uploaded tables in Metabase UI"
echo -e "  2. Set semantic types for GIS fields:"
echo -e "     - lat → Latitude"
echo -e "     - lng → Longitude"
echo -e "     - city → City"
echo -e "  3. Create cards and dashboard from uploaded tables"
echo ""
echo -e "${BLUE}Or use automated setup:${NC}"
echo -e "  ./quickstart.sh --profile local"
echo ""
echo -e "${YELLOW}For full documentation, see:${NC}"
echo -e "  - README.md"
echo -e "  - SKILL.md"
echo ""
