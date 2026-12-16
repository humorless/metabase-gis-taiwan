# Download data
node scripts/metabase-gis-taiwan.mjs download

# Full setup (includes upload, semantic types, cards, dashboard)
echo -e "${BLUE}⚙️  Running full setup...${NC}"
node scripts/metabase-gis-taiwan.mjs setup --profile "$PROFILE"

echo ""
echo -e "${GREEN}======================================${NC}"
echo -e "${GREEN}  Setup Complete!${NC}"
echo -e "${GREEN}======================================${NC}"
echo ""
echo -e "${BLUE}Next steps:${NC}"
echo -e "  1. View your GIS dashboard at: localhost:3000"
echo -e "  2. Explore the Taiwan GIS data"
echo -e "  3. Customize cards as needed"
echo ""
echo -e "${YELLOW}For full documentation, see:${NC}"
echo -e "  - README.md"
echo -e "  - SKILL.md"
echo -e "  - VALIDATION.md (for data validation)"
echo ""
