/**
 * seed-users.js
 * Creates one hub_manager per hub and one branch_manager per branch.
 *
 * Email pattern:
 *   hub_manager   → manager.<hub-slug>@edcl.rw        password: Edcl@2024
 *   branch_manager→ manager.<branch-slug>@edcl.rw     password: Edcl@2024
 *
 * Run: node src/db/seed-users.js
 */

require('dotenv').config();
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const { pool } = require('./pool');

// ── helpers ──────────────────────────────────────────────────────────────────

/** Convert "GATSIBO Branch" → "gatsibo" */
function slug(name) {
  return name
    .toLowerCase()
    .replace(/\s+branch$/i, '')   // drop trailing "branch"
    .replace(/\s+hub$/i, '')      // drop trailing "hub"
    .trim()
    .replace(/[^a-z0-9]+/g, '.');  // non-alphanum → dot
}

// ── data ─────────────────────────────────────────────────────────────────────

const hubs = [
  { id: 'hub-kigali',   name: 'Kigali Hub',   region: 'Kigali City' },
  { id: 'hub-eastern',  name: 'Eastern Hub',  region: 'Eastern Province' },
  { id: 'hub-northern', name: 'Northern Hub', region: 'Northern Province' },
  { id: 'hub-southern', name: 'Southern Hub', region: 'Southern Province' },
  { id: 'hub-western',  name: 'Western Hub',  region: 'Western Province' },
];

const branches = [
  // Eastern
  { id: 'branch-9ee65ec00c85', name: 'GATSIBO Branch',   hubId: 'hub-eastern' },
  { id: 'branch-89c403bd0c03', name: 'KAYONZA Branch',   hubId: 'hub-eastern' },
  { id: 'branch-292348d9f462', name: 'KIREHE Branch',    hubId: 'hub-eastern' },
  { id: 'branch-92a89d511c2c', name: 'NGOMA Branch',     hubId: 'hub-eastern' },
  { id: 'branch-8b5bf9918e44', name: 'NYAGATARE Branch', hubId: 'hub-eastern' },
  { id: 'branch-8ec0860813e4', name: 'RWAMAGANA Branch', hubId: 'hub-eastern' },
  // Kigali
  { id: 'branch-81162fe9b1a4', name: 'BUGESERA Branch',   hubId: 'hub-kigali' },
  { id: 'branch-883c3ff85814', name: 'GICUMBI Branch',    hubId: 'hub-kigali' },
  { id: 'branch-82ce0c482a00', name: 'Jabana Branch',     hubId: 'hub-kigali' },
  { id: 'branch-3c84396fb1ee', name: 'Kacyiru Branch',    hubId: 'hub-kigali' },
  { id: 'branch-03af90d9257a', name: 'Kamonyi Branch',    hubId: 'hub-kigali' },
  { id: 'branch-c88b3c97fa4b', name: 'Kanombe Branch',    hubId: 'hub-kigali' },
  { id: 'branch-30c14f8fe363', name: 'Kicukiro Branch',   hubId: 'hub-kigali' },
  { id: 'branch-7f1a6ccdddf4', name: 'Nyarugenge Branch', hubId: 'hub-kigali' },
  { id: 'branch-d87fd3cb9466', name: 'Remera Branch',     hubId: 'hub-kigali' },
  { id: 'branch-b023d7c49816', name: 'Rulindo Branch',    hubId: 'hub-kigali' },
  // Northern
  { id: 'branch-28253ce1127e', name: 'BURERA Branch',    hubId: 'hub-northern' },
  { id: 'branch-3c993855e364', name: 'GAKENKE Branch',   hubId: 'hub-northern' },
  { id: 'branch-22aeb1df7e4c', name: 'MUSANZE Branch',   hubId: 'hub-northern' },
  { id: 'branch-03b80532e030', name: 'NGORORERO Branch', hubId: 'hub-northern' },
  { id: 'branch-f97208d4812b', name: 'NYABIHU Branch',   hubId: 'hub-northern' },
  { id: 'branch-4977c1b864a0', name: 'RUBAVU Branch',    hubId: 'hub-northern' },
  // Southern
  { id: 'branch-682761f82c9e', name: 'GISAGARA Branch',  hubId: 'hub-southern' },
  { id: 'branch-c492329ab5bb', name: 'HUYE Branch',      hubId: 'hub-southern' },
  { id: 'branch-148586002281', name: 'MUHANGA Branch',   hubId: 'hub-southern' },
  { id: 'branch-e01f6dfbf1a3', name: 'NYAMAGABE Branch', hubId: 'hub-southern' },
  { id: 'branch-28802cd966d7', name: 'NYANZA Branch',    hubId: 'hub-southern' },
  { id: 'branch-2a02d9a1337b', name: 'NYARUGURU Branch', hubId: 'hub-southern' },
  { id: 'branch-bd61a79ea8a1', name: 'RUHANGO Branch',   hubId: 'hub-southern' },
  // Western
  { id: 'branch-37ac2b06afeb', name: 'KARONGI Branch',    hubId: 'hub-western' },
  { id: 'branch-0e12d44c0ea7', name: 'NYAMASHEKE Branch', hubId: 'hub-western' },
  { id: 'branch-dee0a198cd96', name: 'RUSIZI Branch',     hubId: 'hub-western' },
  { id: 'branch-29e570c40b1b', name: 'RUTSIRO Branch',    hubId: 'hub-western' },
];

const PASSWORD = 'Edcl@2024';

// ── main ─────────────────────────────────────────────────────────────────────

async function seed() {
  const hash = await bcrypt.hash(PASSWORD, 10);
  const rows = [];

  // 5 hub managers
  for (const hub of hubs) {
    const s = slug(hub.name);
    rows.push({
      id:       uuidv4(),
      email:    `manager.${s}@edcl.rw`,
      fullName: `${hub.name} Manager`,
      role:     'hub_manager',
      branch:   null,
      hubId:    hub.id,
    });
  }

  // 33 branch managers (skip the two placeholder "Branch Branch" / "BRANCH Branch")
  const skipNames = ['branch branch', 'branch branch'];
  for (const br of branches) {
    if (skipNames.includes(br.name.toLowerCase())) continue;
    const s = slug(br.name);
    rows.push({
      id:       uuidv4(),
      email:    `manager.${s}@edcl.rw`,
      fullName: `${br.name} Manager`,
      role:     'branch_manager',
      branch:   br.name.replace(/ Branch$/i, '').trim(),
      hubId:    br.hubId,
    });
  }

  console.log(`\nSeeding ${rows.length} users (password: ${PASSWORD})\n`);

  let inserted = 0;
  let skipped  = 0;

  for (const u of rows) {
    try {
      await pool.query(
        `INSERT INTO users (id, email, password_hash, full_name, role, branch, hub_id)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [u.id, u.email, hash, u.fullName, u.role, u.branch, u.hubId]
      );
      console.log(`  ✓  ${u.email}  [${u.role}]`);
      inserted++;
    } catch (err) {
      if (err.code === 'ER_DUP_ENTRY') {
        console.log(`  –  ${u.email}  (already exists, skipped)`);
        skipped++;
      } else {
        console.error(`  ✗  ${u.email}  ERROR: ${err.message}`);
      }
    }
  }

  console.log(`\nDone: ${inserted} inserted, ${skipped} skipped.`);
  console.log(`\nCredentials summary:`);
  console.log(`  Password for all:  ${PASSWORD}`);
  console.log(`  Hub managers:      manager.<hub>@edcl.rw`);
  console.log(`  Branch managers:   manager.<branch>@edcl.rw`);
  console.log(`\nExamples:`);
  console.log(`  manager.kigali@edcl.rw       → Kigali Hub Manager`);
  console.log(`  manager.eastern@edcl.rw      → Eastern Hub Manager`);
  console.log(`  manager.kicukiro@edcl.rw     → Kicukiro Branch Manager`);
  console.log(`  manager.musanze@edcl.rw      → MUSANZE Branch Manager`);

  await pool.end();
}

seed().catch(err => {
  console.error('Fatal:', err.message);
  process.exit(1);
});
