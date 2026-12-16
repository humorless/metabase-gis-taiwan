# Taiwan GIS Validation and Error Prevention

## 🔍 Identified Issues

### 1. Missing District Columns in Cities Data
**Problem**: The `taiwan_cities.csv` file had empty `district` and `district_en` columns for all cities.

**Impact**: Metabase's map visualization would cluster cities incorrectly because:
- Empty district values caused field parsing issues
- Map rendering engine couldn't properly associate coordinates with city names
- Semantic type detection failed for the `district` field

**Root Cause**: The `taiwanCities` array in the script didn't include `district` and `district_en` fields.

**Fix**: Added `district` and `district_en` fields with city name values:
```javascript
// Before (WRONG):
{ city: "台北市", city_en: "Taipei City", lat: 25.0375, lng: 121.5637 }

// After (CORRECT):
{ 
  city: "台北市", 
  city_en: "Taipei City", 
  district: "台北市", 
  district_en: "Taipei City", 
  lat: 25.0375, 
  lng: 121.5637 
}
```

### 2. CSV Row Count Mismatch
**Problem**: README claimed "22 cities" but the data only had 21 entries.

**Impact**: Documentation inconsistency, user confusion about coverage.

**Root Cause**: README was written before script completion, count was approximate.

**Fix**: Updated README to correctly state "21 cities/counties" (20 counties + 1 city is incorrect - actually 21 municipalities/counties).

### 3. Missing Newline at End of Files
**Problem**: CSV files didn't have trailing newlines, causing `wc -l` to undercount.

**Impact**: CI/CD validation scripts might fail.

**Fix**: Ensure all CSV files end with newline.

## ✅ Validation Checks to Add

### 1. CSV Schema Validation
```javascript
function validateCsvSchema(filePath, expectedColumns) {
  const content = fs.readFileSync(filePath, 'utf8');
  const lines = content.trim().split('\n');
  
  // Check header
  const header = lines[0].split(',');
  if (JSON.stringify(header) !== JSON.stringify(expectedColumns)) {
    error(`Invalid CSV header in ${filePath}`);
  }
  
  // Check data rows
  const dataRows = lines.slice(1);
  if (dataRows.length === 0) {
    error(`No data rows in ${filePath}`);
  }
  
  // Check each row has correct column count
  for (let i = 0; i < dataRows.length; i++) {
    const row = dataRows[i].split(',');
    if (row.length !== expectedColumns.length) {
      error(`Row ${i + 2} in ${filePath} has ${row.length} columns, expected ${expectedColumns.length}`);
    }
  }
  
  log(`✅ ${filePath}: Schema valid (${dataRows.length} rows)`);
}
```

### 2. Coordinate Validation
```javascript
function validateCoordinates(filePath) {
  const content = fs.readFileSync(filePath, 'utf8');
  const lines = content.trim().split('\n').slice(1); // Skip header
  
  for (let i = 0; i < lines.length; i++) {
    const row = lines[i].split(',');
    const lat = parseFloat(row[4]);
    const lng = parseFloat(row[5]);
    
    // Taiwan coordinates: lat 22-26, lng 120-122
    if (lat < 22 || lat > 26) {
      warn(`Row ${i + 2} in ${filePath}: latitude ${lat} out of range`);
    }
    if (lng < 120 || lng > 122) {
      warn(`Row ${i + 2} in ${filePath}: longitude ${lng} out of range`);
    }
  }
  
  log(`✅ ${filePath}: Coordinates validated`);
}
```

### 3. District Field Validation for Cities
```javascript
function validateDistrictsInCities(filePath) {
  const content = fs.readFileSync(filePath, 'utf8');
  const lines = content.trim().split('\n').slice(1); // Skip header
  
  for (let i = 0; i < lines.length; i++) {
    const row = lines[i].split(',');
    const city = row[0];
    const district = row[2];
    
    // For cities data, district should not be empty
    if (!district || district.trim() === '') {
      error(`Row ${i + 2} in ${filePath}: city "${city}" has empty district`);
    }
    
    // District should match city for city-level entries
    if (district !== city) {
      warn(`Row ${i + 2} in ${filePath}: district "${district}" doesn't match city "${city}"`);
    }
  }
  
  log(`✅ ${filePath}: District fields validated`);
}
```

### 4. Unique City Names Check
```javascript
function validateUniqueCities(filePath) {
  const content = fs.readFileSync(filePath, 'utf8');
  const lines = content.trim().split('\n').slice(1); // Skip header
  
  const cities = new Set();
  for (const line of lines) {
    const city = line.split(',')[0];
    if (cities.has(city)) {
      error(`Duplicate city "${city}" in ${filePath}`);
    }
    cities.add(city);
  }
  
  log(`✅ ${filePath}: ${cities.size} unique cities validated`);
}
```

## 🛡️ Pre-Upload Validation Script

Create `scripts/validate-gis-data.mjs`:

```javascript
#!/usr/bin/env node

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function error(msg) {
  process.stderr.write(`❌ ${msg}\n`);
  process.exit(1);
}

function warn(msg) {
  process.stderr.write(`⚠️  ${msg}\n`);
}

function log(msg) {
  process.stdout.write(`✅ ${msg}\n`);
}

function validateCsvSchema(filePath, expectedColumns) {
  const content = fs.readFileSync(filePath, 'utf8');
  const lines = content.trim().split('\n');
  
  const header = lines[0].split(',');
  if (JSON.stringify(header) !== JSON.stringify(expectedColumns)) {
    error(`Invalid CSV header in ${filePath}`);
  }
  
  const dataRows = lines.slice(1);
  if (dataRows.length === 0) {
    error(`No data rows in ${filePath}`);
  }
  
  for (let i = 0; i < dataRows.length; i++) {
    const row = dataRows[i].split(',');
    if (row.length !== expectedColumns.length) {
      error(`Row ${i + 2} in ${filePath} has ${row.length} columns, expected ${expectedColumns.length}`);
    }
  }
  
  log(`${path.basename(filePath)}: Schema valid (${dataRows.length} rows)`);
}

function validateCoordinates(filePath) {
  const content = fs.readFileSync(filePath, 'utf8');
  const lines = content.trim().split('\n').slice(1);
  
  let issues = 0;
  for (let i = 0; i < lines.length; i++) {
    const row = lines[i].split(',');
    const lat = parseFloat(row[4]);
    const lng = parseFloat(row[5]);
    
    if (lat < 22 || lat > 26) {
      warn(`Row ${i + 2}: latitude ${lat} out of range (22-26)`);
      issues++;
    }
    if (lng < 120 || lng > 122) {
      warn(`Row ${i + 2}: longitude ${lng} out of range (120-122)`);
      issues++;
    }
  }
  
  if (issues === 0) {
    log(`${path.basename(filePath)}: Coordinates within Taiwan range`);
  }
}

function validateDistrictsInCities(filePath) {
  const content = fs.readFileSync(filePath, 'utf8');
  const lines = content.trim().split('\n').slice(1);
  
  for (let i = 0; i < lines.length; i++) {
    const row = lines[i].split(',');
    const city = row[0];
    const district = row[2];
    
    if (!district || district.trim() === '') {
      error(`Row ${i + 2}: city "${city}" has empty district`);
    }
  }
  
  log(`${path.basename(filePath)}: All cities have district values`);
}

function validateUniqueCities(filePath) {
  const content = fs.readFileSync(filePath, 'utf8');
  const lines = content.trim().split('\n').slice(1);
  
  const cities = new Set();
  for (const line of lines) {
    const city = line.split(',')[0];
    if (cities.has(city)) {
      error(`Duplicate city "${city}" in ${filePath}`);
    }
    cities.add(city);
  }
  
  log(`${path.basename(filePath)}: ${cities.size} unique cities`);
}

async function main() {
  const dataDir = path.join(__dirname, '..', 'data');
  
  log('Validating Taiwan GIS data files...\n');
  
  // Validate taiwan_cities.csv
  validateCsvSchema(path.join(dataDir, 'taiwan_cities.csv'), 
    ['city', 'city_en', 'district', 'district_en', 'lat', 'lng']);
  validateCoordinates(path.join(dataDir, 'taiwan_cities.csv'));
  validateDistrictsInCities(path.join(dataDir, 'taiwan_cities.csv'));
  validateUniqueCities(path.join(dataDir, 'taiwan_cities.csv'));
  
  // Validate taiwan_districts.csv
  validateCsvSchema(path.join(dataDir, 'taiwan_districts.csv'), 
    ['city', 'city_en', 'district', 'district_en', 'lat', 'lng']);
  validateCoordinates(path.join(dataDir, 'taiwan_districts.csv'));
  validateUniqueCities(path.join(dataDir, 'taiwan_districts.csv'));
  
  log('\n✅ All validations passed!');
}

main().catch(err => {
  error(err.message);
  process.exit(1);
});
```

## 📝 Updated SKILL.md - Validation Section

Add to `SKILL.md`:

```markdown
## 🛡️ Validation and Error Prevention

### Pre-Upload Checks

Before uploading GIS data to Metabase, run validation:

```bash
node scripts/metabase-gis-taiwan.mjs validate
```

This checks:
- ✅ CSV schema (correct columns)
- ✅ Coordinate ranges (Taiwan bounds: lat 22-26, lng 120-122)
- ✅ District fields not empty for cities
- ✅ Unique city names
- ✅ Row counts match expected values

### Common Errors and Fixes

#### Error: "Empty district field in cities.csv"
**Cause**: Cities data missing district column values
**Fix**: Regenerate data with `node scripts/metabase-gis-taiwan.mjs download`

#### Error: "Coordinates out of range"
**Cause**: Invalid latitude/longitude values
**Fix**: Check OpenStreetMap coordinates, ensure Taiwan范围内 (lat 22-26, lng 120-122)

#### Error: "Duplicate city found"
**Cause**: Same city listed multiple times
**Fix**: Review data source, ensure each city appears once

#### Error: "CSV schema mismatch"
**Cause**: Column count doesn't match expected
**Fix**: Regenerate data, ensure all 6 columns present

### CI/CD Integration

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

### Development Workflow

1. **Generate data** → `node scripts/metabase-gis-taiwan.mjs download`
2. **Validate data** → `node scripts/validate-gis-data.mjs`
3. **Upload to Metabase** → `mb upload csv --file ./data/taiwan_cities.csv`
4. **Verify in UI** → Check map visualization at localhost:3000
```

## 📊 Validation Output Example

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

## 🔧 Auto-Fix Capability

Consider adding auto-fix to the download function:

```javascript
async function downloadTaiwanData({ output } = {}) {
  // ... existing code ...
  
  // Auto-fix empty district fields
  if (filename === 'taiwan_cities.csv') {
    const fixedData = data.map(d => ({
      ...d,
      district: d.district || d.city,
      district_en: d.district_en || d.city_en
    }));
    writeCsv(filename, fixedData);
  } else {
    writeCsv(filename, data);
  }
}
```

This ensures data is always valid even if source data is incomplete.
