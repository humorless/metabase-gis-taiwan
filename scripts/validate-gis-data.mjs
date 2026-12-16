#!/usr/bin/env node

// validate-gis-data.mjs - Validate Taiwan GIS data before uploading to Metabase
// This script ensures data quality and prevents common GIS map visualization issues

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Color codes for terminal output
const RED = '\033[0;31m';
const YELLOW = '\033[1;33m';
const GREEN = '\033[0;32m';
const NC = '\033[0m'; // No Color

function log(msg) {
  process.stdout.write(`${GREEN}✅${NC} ${msg}\n`);
}

function warn(msg) {
  process.stderr.write(`${YELLOW}⚠️${NC} ${msg}\n`);
}

function error(msg) {
  process.stderr.write(`${RED}❌${NC} ${msg}\n`);
  process.exit(1);
}

// Validate CSV schema (column names and count)
function validateCsvSchema(filePath, expectedColumns) {
  const content = fs.readFileSync(filePath, 'utf8');
  const lines = content.trim().split('\n');
  
  if (lines.length === 0) {
    error(`${filePath}: File is empty`);
  }
  
  const header = lines[0].split(',');
  if (JSON.stringify(header) !== JSON.stringify(expectedColumns)) {
    error(`${filePath}: Invalid CSV header. Expected: [${expectedColumns.join(', ')}], Got: [${header.join(', ')}]`);
  }
  
  const dataRows = lines.slice(1);
  if (dataRows.length === 0) {
    error(`${filePath}: No data rows found`);
  }
  
  for (let i = 0; i < dataRows.length; i++) {
    const row = dataRows[i].split(',');
    if (row.length !== expectedColumns.length) {
      error(`${filePath}: Row ${i + 2} has ${row.length} columns, expected ${expectedColumns.length}`);
    }
  }
  
  log(`${path.basename(filePath)}: Schema valid (${dataRows.length} rows)`);
}

// Validate coordinates are within Taiwan bounds
function validateCoordinates(filePath) {
  const content = fs.readFileSync(filePath, 'utf8');
  const lines = content.trim().split('\n').slice(1); // Skip header
  let issues = 0;
  
  for (let i = 0; i < lines.length; i++) {
    const row = lines[i].split(',');
    const lat = parseFloat(row[4]);
    const lng = parseFloat(row[5]);
    
    // Taiwan bounds: lat 22-26, lng 120-122
    if (lat < 22 || lat > 26) {
      warn(`${filePath} Row ${i + 2}: latitude ${lat} out of Taiwan range (22-26)`);
      issues++;
    }
    if (lng < 120 || lng > 122) {
      warn(`${filePath} Row ${i + 2}: longitude ${lng} out of Taiwan range (120-122)`);
      issues++;
    }
  }
  
  if (issues === 0) {
    log(`${path.basename(filePath)}: All coordinates within Taiwan range`);
  }
}

// Validate district fields are not empty for cities data
function validateDistrictsInCities(filePath) {
  const content = fs.readFileSync(filePath, 'utf8');
  const lines = content.trim().split('\n').slice(1); // Skip header
  let issues = 0;
  
  for (let i = 0; i < lines.length; i++) {
    const row = lines[i].split(',');
    const city = row[0];
    const district = row[2];
    
    // For cities data, district should not be empty
    if (!district || district.trim() === '') {
      error(`${filePath} Row ${i + 2}: city "${city}" has empty district field`);
      issues++;
    }
  }
  
  if (issues === 0) {
    log(`${path.basename(filePath)}: All cities have district values`);
  }
}

// Validate unique city names
function validateUniqueCities(filePath) {
  const content = fs.readFileSync(filePath, 'utf8');
  const lines = content.trim().split('\n').slice(1); // Skip header
  
  const cities = new Set();
  for (const line of lines) {
    const city = line.split(',')[0];
    if (cities.has(city)) {
      error(`${filePath}: Duplicate city "${city}" found`);
    }
    cities.add(city);
  }
  
  log(`${path.basename(filePath)}: ${cities.size} unique cities validated`);
}

// Validate data row count matches expected
function validateRowCount(filePath, expectedCount, dataName) {
  const content = fs.readFileSync(filePath, 'utf8');
  const lines = content.trim().split('\n').slice(1); // Skip header
  
  if (lines.length !== expectedCount) {
    warn(`${filePath}: Expected ${expectedCount} ${dataName}, found ${lines.length}`);
  } else {
    log(`${path.basename(filePath)}: ${dataName} count matches expected (${expectedCount})`);
  }
}

// Main validation function
async function main() {
  console.log('\n========================================');
  console.log(' Taiwan GIS Data Validation');
  console.log('========================================\n');
  
  // Get the directory containing this script
  const scriptDir = path.dirname(__filename);
  const projectRoot = path.join(scriptDir, '..');
  const dataDir = path.join(projectRoot, 'data');
  
  // Check if data directory exists
  if (!fs.existsSync(dataDir)) {
    error(`Data directory not found: ${dataDir}`);
  }
  
  const files = fs.readdirSync(dataDir);
  
  if (!files.includes('taiwan_cities.csv')) {
    error(`Missing: ${dataDir}/taiwan_cities.csv`);
  }
  if (!files.includes('taiwan_districts.csv')) {
    error(`Missing: ${dataDir}/taiwan_districts.csv`);
  }
  
  const expectedColumns = ['city', 'city_en', 'district', 'district_en', 'lat', 'lng'];
  
  // Validate taiwan_cities.csv
  console.log('Validating taiwan_cities.csv...');
  validateCsvSchema(path.join(dataDir, 'taiwan_cities.csv'), expectedColumns);
  validateCoordinates(path.join(dataDir, 'taiwan_cities.csv'));
  validateDistrictsInCities(path.join(dataDir, 'taiwan_cities.csv'));
  validateUniqueCities(path.join(dataDir, 'taiwan_cities.csv'));
  validateRowCount(path.join(dataDir, 'taiwan_cities.csv'), 21, 'cities');
  
  // Validate taiwan_districts.csv
  console.log('\nValidating taiwan_districts.csv...');
  validateCsvSchema(path.join(dataDir, 'taiwan_districts.csv'), expectedColumns);
  validateCoordinates(path.join(dataDir, 'taiwan_districts.csv'));
  validateUniqueCities(path.join(dataDir, 'taiwan_districts.csv'));
  // District count can vary, so don't enforce exact count
  
  console.log('\n========================================');
  console.log(' ✅ All validations passed!');
  console.log('========================================\n');
}

main().catch(err => {
  error(`Validation failed: ${err.message}`);
  process.exit(1);
});
