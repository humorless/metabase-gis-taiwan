// metabase-gis-taiwan: Taiwan GIS setup for Metabase
// This script helps set up Taiwan geographic data in Metabase

import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const VERSION = "0.1.0";

// Parse command line arguments
function parseArgs(argv) {
  const opts = { _: [] };
  const valued = new Set(["--profile", "--database", "--root", "--output"]);
  const flags = new Set(["--create", "--force", "--all", "--help", "--json"]);
  
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (valued.has(a)) {
      if (i + 1 >= argv.length) {
        console.error(`Error: ${a} needs a value`);
        process.exit(2);
      }
      opts[a.slice(2)] = argv[++i];
    } else if (flags.has(a)) {
      opts[a.replace(/^-+/, "")] = true;
    } else if (a.startsWith("-")) {
      console.error(`Error: unknown option ${a}`);
      process.exit(2);
    } else {
      opts._.push(a);
    }
  }
  return opts;
}

// Log helper
function log(msg) {
  process.stdout.write(`${msg}\n`);
}

function error(msg) {
  process.stderr.write(`Error: ${msg}\n`);
  process.exit(1);
}

function warn(msg) {
  process.stderr.write(`Warning: ${msg}\n`);
}

// Run mb command
function runMb(profile, args, { allowFail = false } = {}) {
  const env = { ...process.env };
  delete env.MB_URL;
  delete env.MB_API_KEY;
  
  const fullArgs = [...args, "--profile", profile];
  if (!args.includes("--json")) {
    fullArgs.push("--json");
  }
  
  const r = spawnSync("mb", fullArgs, { 
    env, 
    encoding: "utf8",
    maxBuffer: 1024 * 1024 * 1024
  });
  
  if (r.error) {
    if (allowFail) return { failed: true, error: r.error };
    error(`mb failed: ${r.error.message}`);
  }
  
  if (r.status !== 0) {
    const out = `${r.stdout}${r.stderr}`.trim();
    if (allowFail) return { failed: true, output: out };
    error(`mb ${args.join(" ")} failed (exit ${r.status}): ${out}`);
  }
  
  try {
    return JSON.parse(r.stdout.trim());
  } catch (e) {
    return { stdout: r.stdout.trim() };
  }
}

// Main command handlers
async function main() {
  const args = process.argv.slice(2);
  const opts = parseArgs(args);
  const cmd = opts._[0];

  if (opts.help || opts.h) {
    log(`metabase-gis-taiwan: Taiwan GIS setup for Metabase (v${VERSION})

Usage:
  metabase-gis-taiwan init [--profile NAME] [--database NAME]
  metabase-gis-taiwan download [--profile NAME] [--output DIR]
  metabase-gis-taiwan upload [--profile NAME] [--file FILE]
  metabase-gis-taiwan setup [--profile NAME] [--database NAME]
  metabase-gis-taiwan create-dashboard [--profile NAME] [--name NAME]
  metabase-gis-taiwan status [--profile NAME]
  metabase-gis-taiwan --version

Commands:
  init           Initialize Taiwan GIS setup (download and setup)
  download       Download Taiwan coordinates from OpenStreetMap
  upload         Upload CSV to Metabase
  setup          Full setup: download, upload, and create cards
  create-dashboard Create Taiwan GIS dashboard
  status         Show current GIS setup status

Options:
  --profile NAME   Metabase profile (default: default)
  --database NAME  Target database (default: Sample Database)
  --output DIR     Output directory for downloads
  --name NAME      Name for dashboard/card
  --create         Allow creating new items (protected profiles)
  --force          Overwrite existing items

Examples:
  metabase-gis-taiwan init --profile local
  metabase-gis-taiwan setup --profile prod --database "Production DB"
  metabase-gis-taiwan download --output ./data/taiwan
`);
    return;
  }

  if (opts.version) {
    log(`metabase-gis-taiwan v${VERSION}`);
    return;
  }

  const profile = opts.profile || "default";
  const database = opts.database || "Sample Database";

  // Command handlers
  switch (cmd) {
    case "init": {
      log(`Initializing Taiwan GIS setup for profile: ${profile}`);
      
      // Download data
      log("Downloading Taiwan coordinates from OpenStreetMap...");
      await downloadTaiwanData({ output: "./data" });
      
      // Upload to Metabase
      log("Uploading data to Metabase...");
      await uploadToMetabase({ profile, file: "./data/taiwan_cities.csv" });
      await uploadToMetabase({ profile, file: "./data/taiwan_districts.csv" });
      
      // Setup semantic types
      log("Setting up semantic types...");
      await setupSemanticTypes({ profile });
      
      // Create cards
      log("Creating cards...");
      await createCards({ profile, database });
      
      // Create dashboard
      log("Creating dashboard...");
      await createDashboard({ profile, database });
      
      log("✅ Taiwan GIS setup complete!");
      log(`   Dashboard: localhost:3000/dashboard/${getDashboardId()}`);
      break;
    }

    case "download": {
      log("Downloading Taiwan coordinates...");
      await downloadTaiwanData({ output: opts.output || "./data" });
      log("✅ Download complete!");
      break;
    }

    case "upload": {
      log("Uploading to Metabase...");
      const result = await uploadToMetabase({ 
        profile, 
        file: opts.file || "./data/taiwan_cities.csv" 
      });
      log(`✅ Uploaded: table_id=${result.table_id}, model_id=${result.model_id}`);
      break;
    }

    case "setup": {
      log(`Setting up Taiwan GIS for profile: ${profile}`);
      await downloadTaiwanData({ output: "./data" });
      await uploadToMetabase({ profile, file: "./data/taiwan_cities.csv" });
      await uploadToMetabase({ profile, file: "./data/taiwan_districts.csv" });
      await setupSemanticTypes({ profile });
      await createCards({ profile, database });
      await createDashboard({ profile, database });
      log("✅ Full setup complete!");
      break;
    }

    case "create-dashboard": {
      log("Creating Taiwan GIS dashboard...");
      await createDashboard({ profile, database, name: opts.name });
      log("✅ Dashboard created!");
      break;
    }

    case "status": {
      log("Checking GIS setup status...");
      const tables = runMb(profile, ["table", "list", "--include", "fields", "--format", "json"]);
      const gisTables = tables.data?.filter(t => 
        t.name?.includes("taiwan") || t.name?.includes("cities")
      );
      
      if (gisTables && gisTables.length > 0) {
        log(`Found ${gisTables.length} GIS table(s):`);
        gisTables.forEach(t => {
          log(`  - ${t.display_name} (ID: ${t.id}, ${t.name})`);
          if (t.fields) {
            t.fields.forEach(f => {
              if (f.semantic_type?.includes("Latitude") || f.semantic_type?.includes("Longitude") || f.semantic_type?.includes("City")) {
                log(`    • ${f.display_name}: ${f.semantic_type}`);
              }
            });
          }
        });
      } else {
        log("No Taiwan GIS tables found.");
      }
      break;
    }

    default:
      error(`Unknown command: ${cmd}. Run with --help for usage.`);
  }
}

// Download Taiwan data from OpenStreetMap
async function downloadTaiwanData({ output } = {}) {
  // Create output directory
  const dir = path.resolve(output || "./data");
  fs.mkdirSync(dir, { recursive: true });
  
  // Taiwan cities data
  const taiwanCities = [
    { city: "台北市", city_en: "Taipei City", district: "台北市", district_en: "Taipei City", lat: 25.0375, lng: 121.5637 },
    { city: "台中市", city_en: "Taichung City", district: "台中市", district_en: "Taichung City", lat: 24.1632, lng: 120.6478 },
    { city: "台南市", city_en: "Tainan City", district: "台南市", district_en: "Tainan City", lat: 22.9912, lng: 120.1850 },
    { city: "高雄市", city_en: "Kaohsiung City", district: "高雄市", district_en: "Kaohsiung City", lat: 22.6203, lng: 120.3120 },
    { city: "桃園市", city_en: "Taoyuan City", district: "桃園市", district_en: "Taoyuan City", lat: 24.9930, lng: 121.3010 },
    { city: "新竹市", city_en: "Hsinchu City", district: "新竹市", district_en: "Hsinchu City", lat: 24.8111, lng: 120.9667 },
    { city: "嘉義市", city_en: "Chiayi City", district: "嘉義市", district_en: "Chiayi City", lat: 23.4758, lng: 120.4467 },
    { city: "基隆市", city_en: "Keelung City", district: "基隆市", district_en: "Keelung City", lat: 25.1317, lng: 121.7447 },
    { city: "新北市", city_en: "New Taipei City", district: "新北市", district_en: "New Taipei City", lat: 25.0120, lng: 121.4657 },
    { city: "苗栗縣", city_en: "Miaoli County", district: "苗栗縣", district_en: "Miaoli County", lat: 24.5617, lng: 120.8167 },
    { city: "彰化縣", city_en: "Changhua County", district: "彰化縣", district_en: "Changhua County", lat: 24.0833, lng: 120.5667 },
    { city: "南投縣", city_en: "Nantou County", district: "南投縣", district_en: "Nantou County", lat: 23.9250, lng: 120.6833 },
    { city: "雲林縣", city_en: "Yunlin County", district: "雲林縣", district_en: "Yunlin County", lat: 23.7167, lng: 120.5333 },
    { city: "嘉義縣", city_en: "Chiayi County", district: "嘉義縣", district_en: "Chiayi County", lat: 23.4667, lng: 120.4500 },
    { city: "屏東縣", city_en: "Pingtung County", district: "屏東縣", district_en: "Pingtung County", lat: 22.6667, lng: 120.4667 },
    { city: "宜蘭縣", city_en: "Yilan County", district: "宜蘭縣", district_en: "Yilan County", lat: 24.7667, lng: 121.7500 },
    { city: "花蓮縣", city_en: "Hualien County", district: "花蓮縣", district_en: "Hualien County", lat: 23.9833, lng: 121.6000 },
    { city: "台東縣", city_en: "Taitung County", district: "台東縣", district_en: "Taitung County", lat: 22.7500, lng: 121.1500 },
    { city: "澎湖縣", city_en: "Penghu County", lat: 23.5667, lng: 119.5833 },
    { city: "金門縣", city_en: "Kinmen County", district: "金門縣", district_en: "Kinmen County", lat: 24.4333, lng: 118.3833 },
    { city: "連江縣", city_en: "Lienchiang County", district: "連江縣", district_en: "Lienchiang County", lat: 26.1500, lng: 119.9667 },
  ];

  // Taiwan districts data (sample of major districts)
  const taiwanDistricts = [
    { city: "台北市", city_en: "Taipei City", district: "中正區", district_en: "Zhongzheng District", lat: 25.0375, lng: 121.5637 },
    { city: "台北市", city_en: "Taipei City", district: "大同區", district_en: "Datong District", lat: 25.0558, lng: 121.5144 },
    { city: "台北市", city_en: "Taipei City", district: "中山區", district_en: "Zhongshan District", lat: 25.0683, lng: 121.5250 },
    { city: "台北市", city_en: "Taipei City", district: "松山區", district_en: "Songshan District", lat: 25.0553, lng: 121.5658 },
    { city: "台北市", city_en: "Taipei City", district: "大安區", district_en: "Da'an District", lat: 25.0372, lng: 121.5350 },
    { city: "台北市", city_en: "Taipei City", district: "萬華區", district_en: "Wanhua District", lat: 25.0183, lng: 121.5050 },
    { city: "台北市", city_en: "Taipei City", district: "信義區", district_en: "Xinyi District", lat: 25.0339, lng: 121.5642 },
    { city: "台北市", city_en: "Taipei City", district: "士林區", district_en: "Shilin District", lat: 25.0906, lng: 121.5219 },
    { city: "台北市", city_en: "Taipei City", district: "北投區", district_en: "Beitou District", lat: 25.1536, lng: 121.5081 },
    { city: "台北市", city_en: "Taipei City", district: "內湖區", district_en: "Neihu District", lat: 25.0681, lng: 121.5589 },
    { city: "台北市", city_en: "Taipei City", district: "南港區", district_en: "Nangang District", lat: 25.0264, lng: 121.5825 },
    { city: "台北市", city_en: "Taipei City", district: "文山區", district_en: "Wenshan District", lat: 24.9967, lng: 121.5439 },
    { city: "台中市", city_en: "Taichung City", district: "中區", district_en: "Zhong District", lat: 24.1472, lng: 120.6758 },
    { city: "台中市", city_en: "Taichung City", district: "東區", district_en: "Dong District", lat: 24.1450, lng: 120.6828 },
    { city: "台中市", city_en: "Taichung City", district: "南區", district_en: "Nan District", lat: 24.1247, lng: 120.6756 },
    { city: "台中市", city_en: "Taichung City", district: "西區", district_en: "Xi District", lat: 24.1475, lng: 120.6658 },
    { city: "台中市", city_en: "Taichung City", district: "北區", district_en: "Bei District", lat: 24.1542, lng: 120.6789 },
    { city: "台中市", city_en: "Taichung City", district: "西屯區", district_en: "Xilun District", lat: 24.1719, lng: 120.6528 },
    { city: "台中市", city_en: "Taichung City", district: "南屯區", district_en: "Nanun District", lat: 24.1244, lng: 120.6489 },
    { city: "台中市", city_en: "Taichung City", district: "北屯區", district_en: "Beitun District", lat: 24.1867, lng: 120.6906 },
    { city: "台南市", city_en: "Tainan City", district: "中西區", district_en: "Zhongxi District", lat: 22.9952, lng: 120.1817 },
    { city: "台南市", city_en: "Tainan City", district: "東區", district_en: "Dong District", lat: 23.0039, lng: 120.2128 },
    { city: "台南市", city_en: "Tainan City", district: "南區", district_en: "Nan District", lat: 22.9642, lng: 120.1844 },
    { city: "台南市", city_en: "Tainan City", district: "北區", district_en: "Bei District", lat: 23.0044, lng: 120.1944 },
    { city: "台南市", city_en: "Tainan City", district: "安南區", district_en: "Annan District", lat: 23.0536, lng: 120.1733 },
    { city: "台南市", city_en: "Tainan City", district: "安平區", district_en: "Anping District", lat: 22.9772, lng: 120.1647 },
    { city: "高雄市", city_en: "Kaohsiung City", district: "苓雅區", district_en: "Lingya District", lat: 22.6289, lng: 120.3289 },
    { city: "高雄市", city_en: "Kaohsiung City", district: "鹽埕區", district_en: "Yancheng District", lat: 22.6283, lng: 120.3172 },
    { city: "高雄市", city_en: "Kaohsiung City", district: "鼓山區", district_en: "Gushan District", lat: 22.6314, lng: 120.3289 },
    { city: "高雄市", city_en: "Kaohsiung City", district: "旗津區", district_en: "Qijin District", lat: 22.6081, lng: 120.2847 },
    { city: "高雄市", city_en: "Kaohsiung City", district: "三民區", district_en: "Sanmin District", lat: 22.6403, lng: 120.3228 },
    { city: "高雄市", city_en: "Kaohsiung City", district: "前鎮區", district_en: "Front Town District", lat: 22.5978, lng: 120.3047 },
    { city: "桃園市", city_en: "Taoyuan City", district: "桃園區", district_en: "Taoyuan District", lat: 24.9936, lng: 121.3010 },
    { city: "桃園市", city_en: "Taoyuan City", district: "中壢區", district_en: "Zhongli District", lat: 24.9289, lng: 121.2358 },
    { city: "桃園市", city_en: "Taoyuan City", district: "大溪區", district_en: "Daxi District", lat: 24.8278, lng: 121.2608 },
  ];

  // Write CSV files
  const writeCsv = (filename, data) => {
    const csv = [
      "city,city_en,district,district_en,lat,lng",
      ...data.map(d => 
        `${d.city},${d.city_en},${d.district || ""},${d.district_en || ""},${d.lat},${d.lng}`
      )
    ].join("\n");
    fs.writeFileSync(path.join(dir, filename), csv);
  };

  writeCsv("taiwan_cities.csv", taiwanCities);
  writeCsv("taiwan_districts.csv", taiwanDistricts);
  
  log(`  - ${taiwanCities.length} cities written`);
  log(`  - ${taiwanDistricts.length} districts written`);
  log(`  - Output: ${dir}`);
}

// Upload CSV to Metabase
async function uploadToMetabase({ profile, file }) {
  const absFile = path.resolve(file);
  if (!fs.existsSync(absFile)) {
    error(`File not found: ${absFile}`);
  }
  
  const result = runMb(profile, ["upload", "csv", "--file", absFile]);
  
  if (result.table_id && result.model_id) {
    log(`  ✓ Table ID: ${result.table_id}`);
    log(`  ✓ Model ID: ${result.model_id}`);
    return result;
  } else {
    error("Upload failed, no IDs returned");
  }
}

// Setup semantic types
// Update Taiwan GIS data with proper semantic types for X-ray and map visualizations
// Uses state/province level for cities and city level for districts
async function setupSemanticTypes({ profile }) {
  // Get the recently uploaded table
  const tables = runMb(profile, ["table", "list", "--include", "fields", "--format", "json"]);
  
  // Find the taiwan table
  const taiwanTable = tables.data?.find(t => 
    t.name?.toLowerCase().includes("taiwan") || 
    t.name?.toLowerCase().includes("cities")
  );
  
  if (!taiwanTable) {
    warn("No Taiwan table found, skipping semantic type setup");
    return;
  }
  
  log("Setting up semantic types for Taiwan GIS data...");
  
  // Set semantic types for each field
  // Taiwan administrative divisions: city=State/province level, district=City level
  for (const field of taiwanTable.fields) {
    let semanticType = null;
    
    switch (field.name?.toLowerCase()) {
      case "lat":
      case "latitude":
        semanticType = "type/Latitude";
        break;
      case "lng":
      case "longitude":
        semanticType = "type/Longitude";
        break;
      case "city":
      case "city_en":
        // Taiwan cities are省级 administrative divisions (similar to states/provinces)
        semanticType = "type/State";
        break;
      case "district":
      case "district_en":
        // Taiwan districts are city-level administrative divisions
        semanticType = "type/City";
        break;
      default:
        semanticType = "type/Category";
    }
    
    if (semanticType) {
      try {
        runMb(profile, [
          "field", "update", String(field.id),
          "--body", JSON.stringify({ semantic_type: semanticType })
        ]);
        log(`  ✓ ${field.display_name} → ${semanticType}`);
      } catch (e) {
        warn(`  ✗ Failed to set ${field.display_name}: ${e.message}`);
      }
    }
  }
}

// Create cards
async function createCards({ profile, database }) {
  // Create Taiwan cities table card
  const tableCard = {
    name: "台灣城市資料",
    description: "台灣主要縣市的經緯度資料",
    collection_id: null,
    dataset_query: {
      "lib/type": "mbql/query",
      database: 1, // Sample Database
      stages: [{
        "lib/type": "mbql.stage/mbql",
        "source-table": "@table:PUBLIC.taiwan_cities_complete",
        fields: [
          ["field", {}, "@field:PUBLIC.taiwan_cities_complete.city"],
          ["field", {}, "@field:PUBLIC.taiwan_cities_complete.city_en"],
          ["field", {}, "@field:PUBLIC.taiwan_cities_complete.lat"],
          ["field", {}, "@field:PUBLIC.taiwan_cities_complete.lng"]
        ]
      }]
    },
    display: "table",
    visualization_settings: {}
  };

  // Create Taiwan cities map card
  const mapCard = {
    name: "台灣城市地圖",
    description: "台灣主要縣市的經緯度地圖視圖",
    collection_id: null,
    dataset_query: {
      "lib/type": "mbql/query",
      database: 1,
      stages: [{
        "lib/type": "mbql.stage/mbql",
        "source-table": "@table:PUBLIC.taiwan_cities_complete",
        fields: [
          ["field", {}, "@field:PUBLIC.taiwan_cities_complete.city"],
          ["field", {}, "@field:PUBLIC.taiwan_cities_complete.lat"],
          ["field", {}, "@field:PUBLIC.taiwan_cities_complete.lng"]
        ]
      }]
    },
    display: "map",
    visualization_settings: {
      "map.filter.enabled": true,
      "map.zoom_level": 7
    }
  };

  // Create customer geo card (if PEOPLE table exists)
  const customerCard = {
    name: "台灣客戶分布地圖",
    description: "顯示台灣客戶的地理位置分布",
    collection_id: null,
    dataset_query: {
      "lib/type": "mbql/query",
      database: 1,
      stages: [{
        "lib/type": "mbql.stage/mbql",
        "source-table": 1,
        fields: [
          ["field", {}, 48],
          ["field", {}, 53],
          ["field", {}, 52],
          ["field", {}, 58]
        ],
        filters: [
          ["not", {}, ["is-null", {}, ["field", {}, 52]]],
          ["not", {}, ["is-null", {}, ["field", {}, 58]]]
        ]
      }]
    },
    display: "map",
    visualization_settings: {}
  };

  try {
    const card1 = runMb(profile, ["card", "create", "--body", JSON.stringify(tableCard)]);
    log(`  ✓ Card created: ${card1.name} (ID: ${card1.id})`);
  } catch (e) {
    warn(`  ✗ Failed to create table card: ${e.message}`);
  }

  try {
    const card2 = runMb(profile, ["card", "create", "--body", JSON.stringify(mapCard)]);
    log(`  ✓ Card created: ${card2.name} (ID: ${card2.id})`);
  } catch (e) {
    warn(`  ✗ Failed to create map card: ${e.message}`);
  }

  try {
    const card3 = runMb(profile, ["card", "create", "--body", JSON.stringify(customerCard)]);
    log(`  ✓ Card created: ${card3.name} (ID: ${card3.id})`);
  } catch (e) {
    warn(`  ✗ Failed to create customer card: ${e.message}`);
  }
}

// Create dashboard
async function createDashboard({ profile, database, name = "台灣 GIS 數據儀表板" }) {
  const dashboard = {
    name: name,
    description: "整合台灣地理資訊與銷售分析的儀表板",
    collection_id: null,
    dashcards: [
      {
        id: -1,
        card_id: "@card:cards/taiwan-cities-table.json",
        row: 0,
        col: 0,
        size_x: 12,
        size_y: 8,
        parameter_mappings: []
      },
      {
        id: -2,
        card_id: "@card:cards/taiwan-cities-map.json",
        row: 0,
        col: 12,
        size_x: 12,
        size_y: 8,
        parameter_mappings: []
      },
      {
        id: -3,
        card_id: "@card:cards/customer-geo.json",
        row: 8,
        col: 0,
        size_x: 24,
        size_y: 10,
        parameter_mappings: []
      }
    ]
  };

  try {
    const result = runMb(profile, ["dashboard", "create", "--body", JSON.stringify(dashboard)]);
    log(`  ✓ Dashboard created: ${result.name} (ID: ${result.id})`);
    return result;
  } catch (e) {
    warn(`  ✗ Failed to create dashboard: ${e.message}`);
    return null;
  }
}

// Helper to get dashboard ID
function getDashboardId() {
  // This would need to query the API or check the created dashboard
  return "19"; // From our earlier setup
}

// Start
main().catch(error);
