/**
 * @OnlyCurrentDoc
 */

/**
 * Seven Fishes sign-up backend.
 * Paste this into Extensions > Apps Script on the Google Sheet, then
 * Deploy > New deployment > Web app (Execute as: Me, Who has access: Anyone).
 * Sign-ups are stored on the "Signups" tab, one row per dish.
 */

const SHEET_NAME = 'Signups';
const HEADERS = ['id', 'name', 'dish', 'course', 'fish', 'notes', 'createdAt', 'updatedAt'];
const FISH = ['Salmon', 'Clams', 'Crab', 'Calamari', 'Shrimp', 'Lobster', 'Scallops', 'Oysters', 'Tuna', 'Mussels', 'Cod', 'Other fish'];
const COURSES = ['Appetizer', 'Main', 'Side', 'Dessert', 'Drinks'];
const MAX_ROWS = 300;

function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) {
    sh = ss.insertSheet(SHEET_NAME);
    sh.getRange('A:H').setNumberFormat('@'); // keep everything as plain text
    sh.appendRow(HEADERS);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold');
  }
  return sh;
}

function rows_(sh) {
  const last = sh.getLastRow();
  if (last < 2) return [];
  return sh.getRange(2, 1, last - 1, HEADERS.length).getValues()
    .filter(function (r) { return r[0]; })
    .map(function (r) {
      return {
        id: String(r[0]),
        name: String(r[1]),
        dish: String(r[2]),
        course: String(r[3]),
        fish: String(r[4]).split(',').map(function (s) { return s.trim(); }).filter(Boolean),
        notes: String(r[5]),
        createdAt: r[6] instanceof Date ? r[6].toISOString() : String(r[6])
      };
    });
}

function ids_(sh) {
  const last = sh.getLastRow();
  if (last < 2) return [];
  return sh.getRange(2, 1, last - 1, 1).getValues().map(function (r) { return String(r[0]); });
}

// Trim, cap length, and stop anything that looks like a spreadsheet formula
function clean_(value, max) {
  let s = String(value == null ? '' : value).replace(/[\r\n\t]+/g, ' ').trim().slice(0, max);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}

function record_(b) {
  const fish = (Array.isArray(b.fish) ? b.fish : []).filter(function (f) { return FISH.indexOf(f) !== -1; });
  return [
    clean_(b.name, 60),
    clean_(b.dish, 80),
    COURSES.indexOf(b.course) !== -1 ? b.course : 'Main',
    fish.join(', '),
    clean_(b.notes, 300)
  ];
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function doGet() {
  return json_({ ok: true, signups: rows_(sheet_()) });
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const b = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    const sh = sheet_();
    const now = new Date().toISOString();
    let id = null;

    if (b.action === 'add') {
      const rec = record_(b);
      if (!rec[0] || !rec[1]) return json_({ ok: false, error: 'missing_fields' });
      if (sh.getLastRow() - 1 >= MAX_ROWS) return json_({ ok: false, error: 'list_full' });
      id = Utilities.getUuid();
      sh.appendRow([id].concat(rec, [now, now]));
    } else if (b.action === 'update' || b.action === 'delete') {
      const idx = ids_(sh).indexOf(String(b.id));
      if (idx === -1) return json_({ ok: false, error: 'not_found' });
      const row = idx + 2;
      if (b.action === 'update') {
        const rec = record_(b);
        if (!rec[0] || !rec[1]) return json_({ ok: false, error: 'missing_fields' });
        sh.getRange(row, 2, 1, rec.length).setValues([rec]);
        sh.getRange(row, 8).setValue(now);
        id = String(b.id);
      } else {
        sh.deleteRow(row);
      }
    } else {
      return json_({ ok: false, error: 'unknown_action' });
    }
    return json_({ ok: true, id: id, signups: rows_(sh) });
  } catch (err) {
    return json_({ ok: false, error: 'server_error' });
  } finally {
    lock.releaseLock();
  }
}
